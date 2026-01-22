import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

type ProfileData = {
  score: number;
  xpTotal: number;
  stats: {
    vouch: {
      given: { count: number };
      received: { count: number };
    };
    review: {
      received: { positive: number; neutral: number; negative: number };
    };
  };
};

export async function GET() {
  try {
    const supabase = createServerClient();

    // Get all cached users
    const { data: users, error, count } = await supabase
      .from('ethos_users')
      .select('profile_data, last_synced', { count: 'exact' });

    if (error) throw error;

    if (!users || users.length === 0) {
      return NextResponse.json({
        totalCachedUsers: 0,
        lastSyncedAt: null,
        stats: null,
      });
    }

    // Calculate comprehensive stats
    const profiles = users.map(u => u.profile_data as ProfileData);

    const totalVouchesReceived = profiles.reduce((sum, p) => sum + (p.stats?.vouch?.received?.count || 0), 0);
    const totalVouchesGiven = profiles.reduce((sum, p) => sum + (p.stats?.vouch?.given?.count || 0), 0);
    const totalPositiveReviews = profiles.reduce((sum, p) => sum + (p.stats?.review?.received?.positive || 0), 0);
    const totalNeutralReviews = profiles.reduce((sum, p) => sum + (p.stats?.review?.received?.neutral || 0), 0);
    const totalNegativeReviews = profiles.reduce((sum, p) => sum + (p.stats?.review?.received?.negative || 0), 0);
    const totalReviews = totalPositiveReviews + totalNeutralReviews + totalNegativeReviews;

    const scores = profiles.map(p => p.score || 0).filter(s => s > 0);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const maxScore = Math.max(...scores, 0);
    const minScore = scores.length > 0 ? Math.min(...scores) : 0;

    // Score distribution
    const scoreDistribution = {
      untrusted: profiles.filter(p => (p.score || 0) < 400).length,
      questionable: profiles.filter(p => (p.score || 0) >= 400 && (p.score || 0) < 700).length,
      neutral: profiles.filter(p => (p.score || 0) >= 700 && (p.score || 0) < 1000).length,
      known: profiles.filter(p => (p.score || 0) >= 1000 && (p.score || 0) < 1500).length,
      established: profiles.filter(p => (p.score || 0) >= 1500 && (p.score || 0) < 1800).length,
      reputable: profiles.filter(p => (p.score || 0) >= 1800 && (p.score || 0) < 2000).length,
      exemplary: profiles.filter(p => (p.score || 0) >= 2000 && (p.score || 0) < 2200).length,
      distinguished: profiles.filter(p => (p.score || 0) >= 2200 && (p.score || 0) < 2400).length,
      revered: profiles.filter(p => (p.score || 0) >= 2400 && (p.score || 0) < 2600).length,
      renowned: profiles.filter(p => (p.score || 0) >= 2600).length,
    };

    // Get last sync time
    const lastSynced = users.reduce((latest, u) => {
      const syncTime = new Date(u.last_synced).getTime();
      return syncTime > latest ? syncTime : latest;
    }, 0);

    return NextResponse.json({
      totalCachedUsers: count || users.length,
      lastSyncedAt: new Date(lastSynced).toISOString(),
      stats: {
        scores: {
          average: avgScore,
          max: maxScore,
          min: minScore,
        },
        vouches: {
          totalReceived: totalVouchesReceived,
          totalGiven: totalVouchesGiven,
          avgPerUser: Math.round(totalVouchesReceived / users.length * 10) / 10,
        },
        reviews: {
          total: totalReviews,
          positive: totalPositiveReviews,
          neutral: totalNeutralReviews,
          negative: totalNegativeReviews,
          positivePercent: totalReviews > 0 ? Math.round((totalPositiveReviews / totalReviews) * 100) : 0,
        },
        scoreDistribution,
      },
    });
  } catch (error) {
    console.error('Summary error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch summary' },
      { status: 500 }
    );
  }
}
