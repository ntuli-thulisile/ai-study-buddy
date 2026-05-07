import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // If premium, no limits
    if (user.tier === 'premium') {
      return NextResponse.json({
        tier: 'premium',
        limits: {
          uploads: { current: 0, limit: Infinity, remaining: Infinity },
          flashcards: { current: 0, limit: Infinity, remaining: Infinity },
          quiz: { current: 0, limit: Infinity, remaining: Infinity },
        }
      });
    }

    // Free tier limits
    const FREE_UPLOADS_LIMIT = 5;
    const FREE_FLASHCARDS_LIMIT = 50;
    const FREE_QUIZ_LIMIT = 5;

    // Get current month's uploads
    const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
    const uploadCount: any = db.prepare('SELECT COUNT(*) as count FROM materials WHERE user_id = ? AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);

    // Get total generated content for flashcards and quiz (SPEC doesn't specify if it's per month, usually it is or it's a total trial amount. Let's assume per month for now, or just total if not specified otherwise. SPEC says "50 flashcards generated" for Free Tier. Let's stick to total for generation for now as it's a common pattern, but uploads are usually per month.)
    // Actually, usually these are per month. Let's do per month for all to be generous and consistent.
    const flashcardCount: any = db.prepare('SELECT COUNT(*) as count FROM generated_content WHERE user_id = ? AND type = "flashcards" AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);
    const quizCount: any = db.prepare('SELECT COUNT(*) as count FROM generated_content WHERE user_id = ? AND type = "quiz" AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);

    return NextResponse.json({
      tier: 'free',
      limits: {
        uploads: { 
          current: uploadCount.count, 
          limit: FREE_UPLOADS_LIMIT, 
          remaining: Math.max(0, FREE_UPLOADS_LIMIT - uploadCount.count) 
        },
        flashcards: { 
          current: flashcardCount.count, 
          limit: FREE_FLASHCARDS_LIMIT, 
          remaining: Math.max(0, FREE_FLASHCARDS_LIMIT - flashcardCount.count) 
        },
        quiz: { 
          current: quizCount.count, 
          limit: FREE_QUIZ_LIMIT, 
          remaining: Math.max(0, FREE_QUIZ_LIMIT - quizCount.count) 
        },
      }
    });

  } catch (error) {
    console.error('Limit check error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
