import { NextRequest, NextResponse } from 'next/server';
import { ethosClient } from '@/lib/ethos/client';
import { calculateWeeklyScore, WeeklyScore } from '@/lib/scoring/calculator';

export interface LeaderboardEntry {
  address: string;
  profileId: number;
  name: string;
  username: string | null;
  avatarUrl: string;
  score: number;
  rank: number;
  weeklyScore: WeeklyScore;
  stats: {
    reviewsReceived: { positive: number; neutral: number; negative: number };
    vouchesReceived: number;
  };
}

// Extract primary address from userkeys
function getPrimaryAddress(userkeys: string[]): string | null {
  const addressKey = userkeys.find((key) => key.startsWith('address:'));
  return addressKey ? addressKey.replace('address:', '') : null;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');

    // Fetch recent profiles from Ethos (get more to filter and sort)
    const profilesData = await ethosClient.getRecentProfiles({ limit: 50 });

    if (!profilesData || !profilesData.values) {
      return NextResponse.json({
        entries: [],
        total: 0,
        lastUpdated: new Date().toISOString(),
      });
    }

    // Transform profiles to leaderboard entries
    const entries: LeaderboardEntry[] = profilesData.values
      .map((entry) => {
        const primaryAddress = getPrimaryAddress(entry.user.userkeys);
        if (!primaryAddress) return null;

        // Calculate weekly score based on activity
        const weeklyScore = calculateWeeklyScore({
          vouchesReceived: entry.user.stats.vouch.received.count,
          reviewsReceived: {
            positive: entry.user.stats.review.received.positive,
            neutral: entry.user.stats.review.received.neutral,
            negative: entry.user.stats.review.received.negative,
          },
        });

        return {
          address: primaryAddress,
          profileId: entry.profile.id,
          name: entry.user.displayName || `Profile ${entry.profile.id}`,
          username: entry.user.username,
          avatarUrl: entry.user.avatarUrl,
          score: entry.user.score,
          rank: 0,
          weeklyScore,
          stats: {
            reviewsReceived: entry.user.stats.review.received,
            vouchesReceived: entry.user.stats.vouch.received.count,
          },
        };
      })
      .filter((entry): entry is LeaderboardEntry => entry !== null)
      // Sort by score descending
      .sort((a, b) => b.score - a.score)
      // Take top N and assign ranks
      .slice(0, limit)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));

    return NextResponse.json({
      entries,
      total: profilesData.total,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
