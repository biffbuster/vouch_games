import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient } from '@/lib/ethos/client';

const BATCH_SIZE = 50; // Moderate batch size
const MAX_PROFILES = 10000;
const MAX_BATCHES_PER_RUN = 20; // 1000 profiles per run
const DELAY_BETWEEN_BATCHES = 500; // 0.5 second between batches
const TARGET_TOP_USERS = 1000; // Target: top 1000 by score

export async function POST(request: NextRequest) {
  // DISABLED - We have enough data cached
  return NextResponse.json({
    message: 'Bulk sync disabled - sufficient data cached',
    disabled: true,
  });

  /* Original code - uncomment to re-enable
  try {
    const supabase = createServerClient();
    const searchParams = request.nextUrl.searchParams;
    const startOffset = parseInt(searchParams.get('offset') || '0');

    let synced = 0;
    let errors = 0;
    let currentOffset = startOffset;

    // Process batches slowly (limit to MAX_PROFILES total)
    for (let batch = 0; batch < MAX_BATCHES_PER_RUN; batch++) {
      if (currentOffset >= MAX_PROFILES) break;

      let profiles;
      try {
        // Use POST /profiles with sortDirection to get oldest profiles first (higher scores)
        const sortDir = searchParams.get('sort') || 'asc'; // 'asc' = oldest first
        const response = await fetch('https://api.ethos.network/api/v2/profiles', {
          method: 'POST',
          headers: {
            'X-Ethos-Client': 'repdraft@1.0',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sortField: 'createdAt',
            sortDirection: sortDir,
            limit: BATCH_SIZE,
            offset: currentOffset,
          }),
        });

        if (!response.ok) {
          throw new Error(`Ethos API error: ${response.status}`);
        }

        profiles = await response.json();
      } catch (err) {
        console.error(`Failed to fetch batch at offset ${currentOffset}:`, err);
        errors += BATCH_SIZE;
        currentOffset += BATCH_SIZE;
        // Longer delay after error
        await new Promise((resolve) => setTimeout(resolve, 5000));
        continue;
      }

      if (!profiles?.values?.length) break;

      // Prepare batch upsert data
      const upsertData = profiles.values
        .map((profile) => {
          const addressKey = profile.user.userkeys.find((key) => key.startsWith('address:'));
          const address = addressKey ? addressKey.replace('address:', '') : null;

          if (!address) return null;

          return {
            ethos_address: address.toLowerCase(),
            score: profile.user.score || 0,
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
              createdAt: profile.profile.createdAt,
              updatedAt: profile.profile.updatedAt,
            },
            last_synced: new Date().toISOString(),
          };
        })
        .filter(Boolean);

      if (upsertData.length > 0) {
        const { error } = await supabase
          .from('ethos_users')
          .upsert(upsertData as typeof upsertData & object[], {
            onConflict: 'ethos_address',
          });

        if (error) {
          console.error('Batch upsert error:', error);
          errors += upsertData.length;
        } else {
          synced += upsertData.length;
        }
      }

      currentOffset += BATCH_SIZE;

      // Longer delay between batches to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
    }

    const nextOffset = currentOffset < MAX_PROFILES ? currentOffset : null;
    const progress = Math.round((currentOffset / MAX_PROFILES) * 100);

    return NextResponse.json({
      success: true,
      synced,
      errors,
      progress: `${progress}%`,
      currentOffset,
      maxProfiles: MAX_PROFILES,
      nextOffset,
      complete: nextOffset === null,
      message: nextOffset
        ? `Synced ${synced} profiles. Call again with ?offset=${nextOffset} to continue.`
        : `Sync complete! Total: ${synced} profiles.`,
    });
  } catch (error) {
    console.error('Bulk sync error:', error);
    return NextResponse.json(
      { error: 'Failed to bulk sync' },
      { status: 500 }
    );
  }
  */
}

// GET - check sync status
export async function GET() {
  try {
    const supabase = createServerClient();

    // Get cached user count
    const { count: cachedCount } = await supabase
      .from('ethos_users')
      .select('*', { count: 'exact', head: true });

    // Get last sync time
    const { data: lastSynced } = await supabase
      .from('ethos_users')
      .select('last_synced')
      .order('last_synced', { ascending: false })
      .limit(1)
      .single();

    return NextResponse.json({
      cachedProfiles: cachedCount || 0,
      maxProfiles: MAX_PROFILES,
      syncProgress: cachedCount
        ? `${Math.round((Math.min(cachedCount, MAX_PROFILES) / MAX_PROFILES) * 100)}%`
        : '0%',
      lastSyncedAt: lastSynced?.last_synced || null,
    });
  } catch (error) {
    console.error('Error getting sync status:', error);
    return NextResponse.json(
      { error: 'Failed to get sync status' },
      { status: 500 }
    );
  }
}
