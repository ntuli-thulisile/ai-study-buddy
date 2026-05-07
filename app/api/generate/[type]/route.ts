import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import db from '@/lib/db';
import openai from '@/lib/openai';
import { verifyToken } from '@/lib/auth';
import { extractText } from '@/lib/parser';
import { logEvent } from '@/lib/analytics';

export async function POST(
  req: NextRequest,
  { params }: { params: { type: string } }
) {
  try {
    const type = params.type;
    const { materialId } = await req.json();

    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get material content
    const material = db.prepare('SELECT * FROM materials WHERE id = ? AND user_id = ?').get(materialId, user.id) as any;
    if (!material) return NextResponse.json({ error: 'Material not found' }, { status: 404 });

    const text = await extractText(material.file_path, material.file_type);
    
    // Check limits for free tier
    if (user.tier === 'free') {
      const currentMonth = new Date().toISOString().substring(0, 7);
      
      if (type === 'flashcards') {
        const flashcardCount: any = db.prepare('SELECT COUNT(*) as count FROM generated_content WHERE user_id = ? AND type = "flashcards" AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);
        if (flashcardCount.count >= 50) {
          return NextResponse.json({ 
            error: 'Monthly limit for flashcards reached (50). Please upgrade to Premium for unlimited generation.',
            code: 'LIMIT_REACHED'
          }, { status: 403 });
        }
      } else if (type === 'quiz') {
        const quizCount: any = db.prepare('SELECT COUNT(*) as count FROM generated_content WHERE user_id = ? AND type = "quiz" AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);
        if (quizCount.count >= 5) {
          return NextResponse.json({ 
            error: 'Monthly limit for quizzes reached (5). Please upgrade to Premium for unlimited generation.',
            code: 'LIMIT_REACHED'
          }, { status: 403 });
        }
      }
    }

    let prompt = '';
    const systemPrompt = 'You are an AI Study Buddy. Your goal is to help students study more effectively by transforming their learning materials into interactive resources. Always respond in valid JSON format for flashcards, quiz, and explain types.';

    if (type === 'summary') {
      prompt = `Generate a concise 3-sentence summary of the following text, followed by a list of 5-10 key points, and a single-sentence takeaway one-liner.
      
      Format your response like this:
      Summary: [3 sentences]
      
      Key Points:
      - [point 1]
      ...
      
      Takeaway: [one liner]
      
      Text: ${text.substring(0, 15000)}`;
    } else if (type === 'flashcards') {
      prompt = `Generate 10-15 flashcards from the following text. Each flashcard should have a "front" (question or term) and a "back" (answer or definition). 
      Return the result as a JSON object with a key "flashcards" which is an array of objects with "front" and "back" keys.
      
      Text: ${text.substring(0, 15000)}`;
    } else if (type === 'quiz') {
      prompt = `Generate 5-10 multiple choice quiz questions from the following text. Each question should have 4 options and 1 correct answer. Also provide a brief explanation for the correct answer. 
      Return the result as a JSON object with a key "quiz" which is an array of objects with "question", "options" (array of 4 strings), "correctAnswer" (integer index 0-3), and "explanation" keys.
      
      Text: ${text.substring(0, 15000)}`;
    } else if (type === 'explain') {
      prompt = `Provide three versions of an explanation for the core concepts in the following text: 
      1. "Explain like I'm 5" (very simplified)
      2. Medium complexity
      3. Technical deep-dive
      Return the result as a JSON object with keys "simple", "medium", and "technical".
      
      Text: ${text.substring(0, 15000)}`;
    } else {
      return NextResponse.json({ error: 'Invalid generation type' }, { status: 400 });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      response_format: { type: type === 'summary' ? 'text' : 'json_object' }
    });

    const content = response.choices[0].message.content || '';

    const id = uuidv4();
    db.prepare(`
      INSERT INTO generated_content (id, material_id, user_id, type, content)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, materialId, user.id, type, content);

    logEvent('content_generated', { userId: user.id, materialId, type, model: 'gpt-4o-mini' });

    return NextResponse.json({ 
      id, 
      type, 
      content: type === 'summary' ? content : JSON.parse(content) 
    });

  } catch (error: any) {
    console.error('Generation error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { type: string } }
) {
  try {
    const type = params.type;
    const { searchParams } = new URL(req.url);
    const materialId = searchParams.get('materialId');

    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    let results;
    if (materialId) {
      results = db.prepare('SELECT * FROM generated_content WHERE material_id = ? AND type = ? AND user_id = ? ORDER BY created_at DESC')
        .all(materialId, type, user.id);
    } else {
      results = db.prepare('SELECT * FROM generated_content WHERE type = ? AND user_id = ? ORDER BY created_at DESC')
        .all(type, user.id);
    }

    const parsedResults = results.map((r: any) => ({
      ...r,
      content: type === 'summary' ? r.content : JSON.parse(r.content)
    }));

    return NextResponse.json(parsedResults);
  } catch (error) {
    console.error('Fetch generation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
