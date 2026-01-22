import { NextRequest, NextResponse } from 'next/server';
import { ethosClient } from '@/lib/ethos/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'top-score';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

    let users;

    switch (type) {
      case 'top-score':
        users = await ethosClient.getTopUsersByScore(limit);
        break;
      case 'most-active':
        users = await ethosClient.getMostActiveReviewers(limit);
        break;
      default:
        users = await ethosClient.getTopUsersByScore(limit);
    }

    const formattedUsers = users.map((profile) => {
      const addressKey = profile.user.userkeys.find((key) => key.startsWith('address:'));
      const address = addressKey ? addressKey.replace('address:', '') : null;

      return {
        profileId: profile.user.profileId,
        address,
        name: profile.user.displayName,
        username: profile.user.username,
        avatarUrl: profile.user.avatarUrl,
        score: profile.user.score,
        xpTotal: profile.user.xpTotal,
        stats: {
          reviewsReceived: {
            positive: profile.user.stats.review.received.positive,
            neutral: profile.user.stats.review.received.neutral,
            negative: profile.user.stats.review.received.negative,
            total:
              profile.user.stats.review.received.positive +
              profile.user.stats.review.received.neutral +
              profile.user.stats.review.received.negative,
          },
          vouchesReceived: profile.user.stats.vouch.received.count,
          vouchesGiven: profile.user.stats.vouch.given.count,
        },
      };
    });

    // Get overall stats
    const profileStats = await ethosClient.getProfileStats();

    return NextResponse.json({
      type,
      users: formattedUsers,
      totalProfiles: profileStats?.activeProfiles || 0,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
