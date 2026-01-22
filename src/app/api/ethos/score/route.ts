import { NextRequest, NextResponse } from 'next/server';
import { ethosClient } from '@/lib/ethos/client';
import { calculateWeeklyScore, WeeklyScore, PlayerActivity } from '@/lib/scoring/calculator';

export interface PlayerScore {
  address: string;
  profileId: number;
  name: string;
  username: string | null;
  avatarUrl: string;
  ethosScore: number;
  weeklyScore: WeeklyScore;
  activity: PlayerActivity;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address query parameter is required' },
        { status: 400 }
      );
    }

    // Fetch profile data from Ethos
    const profilesData = await ethosClient.getProfiles({ addresses: [address] });

    if (!profilesData || !profilesData.values || profilesData.values.length === 0) {
      return NextResponse.json(
        { error: 'Profile not found', address },
        { status: 404 }
      );
    }

    const entry = profilesData.values[0];
    const user = entry.user;

    // Build activity data
    const activity: PlayerActivity = {
      vouchesReceived: user.stats.vouch.received.count,
      reviewsReceived: {
        positive: user.stats.review.received.positive,
        neutral: user.stats.review.received.neutral,
        negative: user.stats.review.received.negative,
      },
    };

    // Calculate weekly score
    const weeklyScore = calculateWeeklyScore(activity);

    const playerScore: PlayerScore = {
      address,
      profileId: user.profileId,
      name: user.displayName || `Profile ${user.profileId}`,
      username: user.username,
      avatarUrl: user.avatarUrl,
      ethosScore: user.score,
      weeklyScore,
      activity,
    };

    return NextResponse.json(playerScore);
  } catch (error) {
    console.error('Error calculating player score:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
