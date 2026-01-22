import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient } from '@/lib/ethos/client';

function getPrimaryAddress(userkeys: string[]): string | null {
  const addressKey = userkeys.find((key) => key.startsWith('address:'));
  return addressKey ? addressKey.replace('address:', '') : null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;

    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    const normalizedAddress = address.toLowerCase();

    // FAST PATH: Check Supabase cache first
    const supabase = createServerClient();
    const { data: cachedUser } = await supabase
      .from('ethos_users')
      .select('ethos_address, score, profile_data, last_synced')
      .eq('ethos_address', normalizedAddress)
      .single();

    if (cachedUser?.profile_data) {
      const profile = cachedUser.profile_data as Record<string, unknown>;
      const stats = profile.stats as Record<string, unknown> | undefined;
      const reviewStats = stats?.review as Record<string, unknown> | undefined;
      const vouchStats = stats?.vouch as Record<string, unknown> | undefined;

      return NextResponse.json({
        address: cachedUser.ethos_address,
        profileId: profile.profileId,
        name: profile.displayName || `Profile ${profile.profileId}`,
        username: profile.username,
        avatarUrl: profile.avatarUrl,
        description: profile.description,
        score: cachedUser.score,
        stats: {
          reviewsReceived: reviewStats?.received || { positive: 0, neutral: 0, negative: 0 },
          vouchesReceived: (vouchStats?.received as Record<string, unknown>)?.count || 0,
          vouchesGiven: (vouchStats?.given as Record<string, unknown>)?.count || 0,
          xpTotal: profile.xpTotal || 0,
        },
        cached: true,
        lastSynced: cachedUser.last_synced,
      });
    }

    // SLOW PATH: Fetch from Ethos API if not cached
    const profile = await ethosClient.getFullUserProfile(address);

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    const primaryAddress = getPrimaryAddress(profile.user.userkeys) || address;

    // Cache the result for next time (async, don't wait)
    supabase
      .from('ethos_users')
      .upsert({
        ethos_address: primaryAddress.toLowerCase(),
        score: profile.user.score,
        profile_data: {
          profileId: profile.user.profileId,
          displayName: profile.user.displayName,
          username: profile.user.username,
          avatarUrl: profile.user.avatarUrl,
          description: profile.user.description,
          score: profile.user.score,
          xpTotal: profile.user.xpTotal,
          status: profile.user.status,
          stats: profile.user.stats,
        },
        last_synced: new Date().toISOString(),
      }, { onConflict: 'ethos_address' })
      .then(() => {});

    return NextResponse.json({
      address: primaryAddress,
      profileId: profile.user.profileId,
      name: profile.user.displayName || `Profile ${profile.user.profileId}`,
      username: profile.user.username,
      avatarUrl: profile.user.avatarUrl,
      description: profile.user.description,
      score: profile.user.score,
      stats: {
        reviewsReceived: profile.user.stats.review.received,
        vouchesReceived: profile.user.stats.vouch.received.count,
        vouchesGiven: profile.user.stats.vouch.given.count,
        xpTotal: profile.user.xpTotal,
      },
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
