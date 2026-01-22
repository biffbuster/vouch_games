import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '1000'), 1000);

    // Get top users by score (using the score column)
    const { data: users, error, count } = await supabase
      .from('ethos_users')
      .select('ethos_address, score, profile_data, last_synced', { count: 'exact' })
      .order('score', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const formattedUsers = (users || []).map((u, index) => {
      const profile = u.profile_data as Record<string, unknown>;
      return {
        rank: index + 1,
        address: u.ethos_address,
        score: u.score,
        profileId: profile?.profileId,
        displayName: profile?.displayName,
        username: profile?.username,
        avatarUrl: profile?.avatarUrl,
        xpTotal: profile?.xpTotal,
        stats: profile?.stats,
        lastSynced: u.last_synced,
      };
    });

    return NextResponse.json({
      users: formattedUsers,
      total: count || 0,
      limit,
    });
  } catch (error) {
    console.error('Top 1000 error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch top users' },
      { status: 500 }
    );
  }
}
