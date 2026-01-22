import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient } from '@/lib/ethos/client';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient();

    // Get recent profiles from Ethos
    const profiles = await ethosClient.getRecentProfiles({ limit: 100 });

    if (!profiles?.values?.length) {
      return NextResponse.json({
        success: true,
        message: 'No profiles to sync',
        synced: 0
      });
    }

    let synced = 0;
    let errors = 0;

    for (const profile of profiles.values) {
      try {
        // Get the primary address from userkeys
        const addressKey = profile.user.userkeys.find((key) => key.startsWith('address:'));
        const address = addressKey ? addressKey.replace('address:', '') : null;

        if (!address) continue;

        // Prepare profile data for storage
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
          createdAt: profile.profile.createdAt,
          updatedAt: profile.profile.updatedAt,
        };

        // Upsert into ethos_users table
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
          console.error(`Error syncing ${address}:`, error);
          errors++;
        } else {
          synced++;
        }
      } catch (err) {
        console.error('Error processing profile:', err);
        errors++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${synced} profiles`,
      synced,
      errors,
      total: profiles.values.length,
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync Ethos data' },
      { status: 500 }
    );
  }
}

// GET endpoint to check sync status and fetch cached users
export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');
    const orderBy = searchParams.get('orderBy') || 'score';

    // Fetch cached ethos users
    const { data: users, error, count } = await supabase
      .from('ethos_users')
      .select('*', { count: 'exact' })
      .order('last_synced', { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    // Sort by score if requested
    let sortedUsers = users || [];
    if (orderBy === 'score') {
      sortedUsers = sortedUsers.sort((a, b) => {
        const scoreA = (a.profile_data as Record<string, unknown>)?.score as number || 0;
        const scoreB = (b.profile_data as Record<string, unknown>)?.score as number || 0;
        return scoreB - scoreA;
      });
    }

    return NextResponse.json({
      users: sortedUsers.map(u => ({
        address: u.ethos_address,
        ...u.profile_data as Record<string, unknown>,
        lastSynced: u.last_synced,
      })),
      total: count || 0,
    });
  } catch (error) {
    console.error('Error fetching cached users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cached users' },
      { status: 500 }
    );
  }
}
