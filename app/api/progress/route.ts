import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { activityType, count } = await req.json();

    const id = uuidv4();
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Check if entry exists for today and activity type
    const existing: any = db.prepare('SELECT * FROM progress WHERE user_id = ? AND activity_type = ? AND date = ?')
      .get(user.id, activityType, date);

    if (existing) {
      db.prepare('UPDATE progress SET count = count + ? WHERE id = ?')
        .run(count || 1, existing.id);
    } else {
      db.prepare('INSERT INTO progress (id, user_id, activity_type, count, date) VALUES (?, ?, ?, ?, ?)')
        .run(id, user.id, activityType, count || 1, date);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Progress record error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const stats = db.prepare('SELECT activity_type, SUM(count) as total FROM progress WHERE user_id = ? GROUP BY activity_type')
      .all(user.id);
      
    const history = db.prepare('SELECT date, SUM(count) as total FROM progress WHERE user_id = ? GROUP BY date ORDER BY date DESC LIMIT 14')
      .all(user.id);

    // Calculate streak
    const dates: any = db.prepare('SELECT DISTINCT date FROM progress WHERE user_id = ? ORDER BY date DESC')
      .all(user.id);
    
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (dates.length > 0) {
      let lastDate = dates[0].date;
      if (lastDate === today || lastDate === yesterday) {
        streak = 1;
        for (let i = 1; i < dates.length; i++) {
          const expectedDate = new Date(new Date(lastDate).getTime() - 86400000).toISOString().split('T')[0];
          if (dates[i].date === expectedDate) {
            streak++;
            lastDate = dates[i].date;
          } else {
            break;
          }
        }
      }
    }

    return NextResponse.json({ stats, history, streak });
  } catch (error) {
    console.error('Progress fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
