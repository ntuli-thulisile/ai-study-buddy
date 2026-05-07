import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import db from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';
import { logEvent } from '@/lib/analytics';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    const userId = uuidv4();
    const hashedPassword = await hashPassword(password);
    const tier = 'free';

    db.prepare('INSERT INTO users (id, email, password_hash, tier) VALUES (?, ?, ?, ?)')
      .run(userId, email, hashedPassword, tier);

    logEvent('user_registered', { userId, tier });

    const token = generateToken({ id: userId, email, tier });

    const response = NextResponse.json(
      { message: 'User registered successfully', user: { id: userId, email, tier } },
      { status: 201 }
    );

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
