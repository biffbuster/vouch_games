import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

type ProfileData = {
  profileId: number;
  displayName: string;
  username: string | null;
  avatarUrl: string;
  description: string | null;
  score: number;
  xpTotal: number;
  status: string;
  stats: {
    vouch: {
      given: { count: number; amountWeiTotal: string };
      received: { count: number; amountWeiTotal: string };
    };
    review: {
      received: { positive: number; neutral: number; negative: number };
    };
  };
};

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const searchParams = request.nextUrl.searchParams;

    const type = searchParams.get('type') || 'top-score';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const period = searchParams.get('period') || 'all'; // 'week', 'month', 'all'

    // Get all cached users
    const { data: users, error } = await supabase
      .from('ethos_users')
      .select('ethos_address, profile_data, last_synced');

    if (error) throw error;

    if (!users || users.length === 0) {
      return NextResponse.json({ users: [], total: 0 });
    }

    // Sort based on type
    let sorted = users.map(u => ({
      address: u.ethos_address,
      ...(u.profile_data as ProfileData),
      lastSynced: u.last_synced,
    }));

    switch (type) {
      case 'top-score':
        sorted = sorted.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;

      case 'top-reviewers':
        // Users who have received the most reviews (indicates active community engagement)
        sorted = sorted.sort((a, b) => {
          const aTotal = (a.stats?.review?.received?.positive || 0) +
                        (a.stats?.review?.received?.neutral || 0) +
                        (a.stats?.review?.received?.negative || 0);
          const bTotal = (b.stats?.review?.received?.positive || 0) +
                        (b.stats?.review?.received?.neutral || 0) +
                        (b.stats?.review?.received?.negative || 0);
          return bTotal - aTotal;
        });
        break;

      case 'top-positive':
        // Users with most positive reviews
        sorted = sorted.sort((a, b) =>
          (b.stats?.review?.received?.positive || 0) - (a.stats?.review?.received?.positive || 0)
        );
        break;

      case 'top-vouchers':
        // Users who have received the most vouches
        sorted = sorted.sort((a, b) =>
          (b.stats?.vouch?.received?.count || 0) - (a.stats?.vouch?.received?.count || 0)
        );
        break;

      case 'top-vouchers-given':
        // Users who have given the most vouches
        sorted = sorted.sort((a, b) =>
          (b.stats?.vouch?.given?.count || 0) - (a.stats?.vouch?.given?.count || 0)
        );
        break;

      case 'top-xp':
        sorted = sorted.sort((a, b) => (b.xpTotal || 0) - (a.xpTotal || 0));
        break;

      case 'most-controversial':
        // Users with most negative reviews
        sorted = sorted.sort((a, b) =>
          (b.stats?.review?.received?.negative || 0) - (a.stats?.review?.received?.negative || 0)
        );
        break;

      default:
        sorted = sorted.sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    // Return top N
    const topUsers = sorted.slice(0, limit).map((user, index) => ({
      rank: index + 1,
      address: user.address,
      profileId: user.profileId,
      displayName: user.displayName,
      username: user.username,
      avatarUrl: user.avatarUrl,
      score: user.score,
      xpTotal: user.xpTotal,
      stats: {
        vouchesReceived: user.stats?.vouch?.received?.count || 0,
        vouchesGiven: user.stats?.vouch?.given?.count || 0,
        reviewsPositive: user.stats?.review?.received?.positive || 0,
        reviewsNeutral: user.stats?.review?.received?.neutral || 0,
        reviewsNegative: user.stats?.review?.received?.negative || 0,
        reviewsTotal: (user.stats?.review?.received?.positive || 0) +
                     (user.stats?.review?.received?.neutral || 0) +
                     (user.stats?.review?.received?.negative || 0),
      },
    }));

    // Calculate aggregate stats
    const aggregateStats = {
      totalUsers: users.length,
      avgScore: Math.round(sorted.reduce((sum, u) => sum + (u.score || 0), 0) / sorted.length),
      totalVouches: sorted.reduce((sum, u) => sum + (u.stats?.vouch?.received?.count || 0), 0),
      totalReviews: sorted.reduce((sum, u) => sum +
        (u.stats?.review?.received?.positive || 0) +
        (u.stats?.review?.received?.neutral || 0) +
        (u.stats?.review?.received?.negative || 0), 0),
    };

    return NextResponse.json({
      type,
      users: topUsers,
      total: users.length,
      aggregateStats,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
