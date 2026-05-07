import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken, generateToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Update user tier to premium
    db.prepare('UPDATE users SET tier = "premium" WHERE id = ?').run(user.id);

    // Generate a new token with updated tier
    const newToken = generateToken({ 
      id: user.id, 
      email: user.email, 
      tier: 'premium' 
    });

    const response = NextResponse.json({ success: true });
    
    // Update the cookie with the new token
    response.cookies.set('token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Upgrade confirmation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
