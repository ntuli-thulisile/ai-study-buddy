import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { logEvent } from '@/lib/analytics';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type
    const allowedExtensions = ['.pdf', '.docx', '.txt', '.pptx', '.jpg', '.jpeg', '.png', '.webp'];
    const fileExtension = path.extname(file.name).toLowerCase();
    
    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json({ error: 'Invalid file type. Supported: PDF, DOCX, TXT, PPTX, and images.' }, { status: 400 });
    }

    // Check file size (25MB limit for free tier)
    if (user.tier === 'free') {
      if (file.size > 25 * 1024 * 1024) {
        return NextResponse.json({ error: 'File size exceeds 25MB limit' }, { status: 400 });
      }

      // Check upload count limit for the current month
      const currentMonth = new Date().toISOString().substring(0, 7);
      const uploadCount: any = db.prepare('SELECT COUNT(*) as count FROM materials WHERE user_id = ? AND strftime("%Y-%m", created_at) = ?').get(user.id, currentMonth);
      
      if (uploadCount.count >= 5) {
        return NextResponse.json({ 
          error: 'Monthly upload limit reached (5 files). Please upgrade to Premium for unlimited uploads.',
          code: 'LIMIT_REACHED'
        }, { status: 403 });
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = path.extname(file.name);
    const fileName = `${uuidv4()}${fileExtension}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    // Ensure upload directory exists
    await fs.mkdir(uploadDir, { recursive: true });
    
    const filePath = path.join(uploadDir, fileName);

    await fs.writeFile(filePath, buffer);

    const materialId = uuidv4();
    db.prepare(`
      INSERT INTO materials (id, user_id, filename, file_path, file_type, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(materialId, user.id, file.name, `/uploads/${fileName}`, file.type, 'ready');

    logEvent('material_uploaded', { userId: user.id, fileType: file.type, fileSize: file.size });

    return NextResponse.json({ id: materialId, filename: file.name }, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const materials = db.prepare('SELECT * FROM materials WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
    return NextResponse.json(materials);
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
