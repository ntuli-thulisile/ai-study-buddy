import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const materialId = params.id;
    const material = db.prepare('SELECT * FROM materials WHERE id = ? AND user_id = ?').get(materialId, user.id) as any;

    if (!material) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), 'public', material.file_path);
    try {
      await fs.unlink(filePath);
    } catch (err) {
      console.error('Failed to delete file:', err);
      // Continue anyway to delete from DB
    }

    // Delete from DB (cascade should handle generated content if set up, but let's be safe)
    db.prepare('DELETE FROM generated_content WHERE material_id = ?').run(materialId);
    db.prepare('DELETE FROM materials WHERE id = ?').run(materialId);

    return NextResponse.json({ message: 'Material deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
