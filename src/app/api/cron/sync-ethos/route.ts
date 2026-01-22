import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient } from '@/lib/ethos/client';

const BATCH_SIZE = 50; // Smaller batches
const MAX_PROFILES = 10000;
const DELAY_MS = 1000; // 1 second between batches

export async function GET(request: NextRequest) {
  // DISABLED - We have enough data cached
  return NextResponse.json({
    message: 'Sync disabled - sufficient data cached',
    disabled: true,
  });

  /* Original code - uncomment to re-enable
  try {
    // Verify cron secret (for production security)
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createServerClient();

    let synced = 0;
    let errors = 0;
    let currentOffset = 0;
    let consecutiveErrors = 0;

    // Sync profiles at a slow pace
    while (currentOffset < MAX_PROFILES && consecutiveErrors < 5) {
      try {
        const profiles = await ethosClient.getRecentProfiles({
          limit: BATCH_SIZE,
          offset: currentOffset,
        });

        if (!profiles?.values?.length) break;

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
            errors += upsertData.length;
            consecutiveErrors++;
          } else {
            synced += upsertData.length;
            consecutiveErrors = 0;
          }
        }

        currentOffset += BATCH_SIZE;

        // Delay between batches
        await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
      } catch (err) {
        console.error(`Cron batch error at offset ${currentOffset}:`, err);
        errors += BATCH_SIZE;
        consecutiveErrors++;
        currentOffset += BATCH_SIZE;
        // Longer delay after error
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }

    console.log(`Cron sync completed: ${synced} synced, ${errors} errors`);

    return NextResponse.json({
      success: true,
      synced,
      errors,
      offset: currentOffset,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Cron sync error:', error);
    return NextResponse.json(
      { error: 'Cron sync failed' },
      { status: 500 }
    );
  }
  */
}
