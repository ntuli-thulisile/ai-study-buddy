import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // In a real app, check for isAdmin flag.
    // For now, let's just provide the stats.

    // 1. Total users
    const totalUsers: any = db.prepare('SELECT COUNT(*) as count FROM users').get();
    const premiumUsers: any = db.prepare('SELECT COUNT(*) as count FROM users WHERE tier = "premium"').get();

    // 2. Total uploads
    const totalUploads: any = db.prepare('SELECT COUNT(*) as count FROM materials').get();

    // 3. Uploads per day (last 7 days)
    const uploadsHistory = db.prepare(`
      SELECT date(created_at) as date, COUNT(*) as count 
      FROM materials 
      WHERE created_at >= date('now', '-7 days')
      GROUP BY date(created_at)
      ORDER BY date ASC
    `).all();

    // 4. Content types distribution
    const contentTypes = db.prepare(`
      SELECT type, COUNT(*) as count 
      FROM generated_content 
      GROUP BY type
    `).all();

    // 5. Total generations
    const totalGenerations: any = db.prepare('SELECT COUNT(*) as count FROM generated_content').get();

    // 6. Mock API Costs (Estimated)
    // Assume $0.01 per generation on average
    const estimatedCosts = (totalGenerations.count * 0.01).toFixed(2);

    return NextResponse.json({
      overview: {
        totalUsers: totalUsers.count,
        premiumUsers: premiumUsers.count,
        totalUploads: totalUploads.count,
        totalGenerations: totalGenerations.count,
        estimatedCosts,
      },
      uploadsHistory,
      contentTypes,
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
