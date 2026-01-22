import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient } from '@/lib/ethos/client';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    const supabase = createServerClient();

    // Fetch full activity summary from Ethos
    const activitySummary = await ethosClient.getUserActivitySummary(address);

    if (!activitySummary?.profile) {
      return NextResponse.json(
        { error: 'User not found on Ethos' },
        { status: 404 }
      );
    }

    const profile = activitySummary.profile;

    // Prepare comprehensive profile data
    const profileData = {
      profileId: profile.user.profileId,
      displayName: profile.user.displayName,
      username: profile.user.username,
      avatarUrl: profile.user.avatarUrl,
      description: profile.user.description,
      score: profile.user.score,
      xpTotal: profile.user.xpTotal,
      status: profile.user.status,
      stats: profile.user.stats,
      reviews: activitySummary.reviews,
      vouches: activitySummary.vouches,
      slashes: activitySummary.slashes,
      recentActivity: activitySummary.recentActivity.slice(0, 20),
      createdAt: profile.profile.createdAt,
      updatedAt: profile.profile.updatedAt,
    };

    // Upsert into ethos_users
    const { error } = await supabase
      .from('ethos_users')
      .upsert({
        ethos_address: address.toLowerCase(),
        profile_data: profileData,
        last_synced: new Date().toISOString(),
      }, {
        onConflict: 'ethos_address'
      });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: `Synced user ${address}`,
      data: profileData,
    });
  } catch (error) {
    console.error('Error syncing user:', error);
    return NextResponse.json(
      { error: 'Failed to sync user' },
      { status: 500 }
    );
  }
}

// GET - fetch cached user data
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    const supabase = createServerClient();

    const { data: user, error } = await supabase
      .from('ethos_users')
      .select('*')
      .eq('ethos_address', address.toLowerCase())
      .single();

    if (error || !user) {
      // If not cached, fetch from Ethos and cache it
      const activitySummary = await ethosClient.getUserActivitySummary(address);

      if (!activitySummary?.profile) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        cached: false,
        data: activitySummary,
      });
    }

    return NextResponse.json({
      cached: true,
      lastSynced: user.last_synced,
      data: user.profile_data,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}
