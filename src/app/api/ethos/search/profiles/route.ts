import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ethosClient, EthosProfileEntry } from '@/lib/ethos/client';

export interface SearchResult {
  address: string;
  profileId: number;
  name: string;
  username: string | null;
  avatarUrl: string;
  score: number;
  stats: {
    reviewsReceived: { positive: number; neutral: number; negative: number };
    vouchesReceived: number;
    vouchesGiven: number;
    xpTotal: number;
  };
}

function getPrimaryAddress(userkeys: string[]): string | null {
  const addressKey = userkeys.find((key) => key.startsWith('address:'));
  return addressKey ? addressKey.replace('address:', '') : null;
}

function transformToSearchResult(entry: EthosProfileEntry): SearchResult | null {
  const primaryAddress = getPrimaryAddress(entry.user.userkeys);
  if (!primaryAddress) return null;

  return {
    address: primaryAddress,
    profileId: entry.user.profileId,
    name: entry.user.displayName || `Profile ${entry.user.profileId}`,
    username: entry.user.username,
    avatarUrl: entry.user.avatarUrl,
    score: entry.user.score,
    stats: {
      reviewsReceived: entry.user.stats.review.received,
      vouchesReceived: entry.user.stats.vouch.received.count,
      vouchesGiven: entry.user.stats.vouch.given.count,
      xpTotal: entry.user.xpTotal,
    },
  };
}

function transformCachedToSearchResult(cached: {
  ethos_address: string;
  score: number;
  profile_data: Record<string, unknown>;
}): SearchResult | null {
  const profile = cached.profile_data;
  if (!profile) return null;

  const stats = profile.stats as Record<string, unknown> | undefined;
  const reviewStats = stats?.review as Record<string, unknown> | undefined;
  const vouchStats = stats?.vouch as Record<string, unknown> | undefined;

  return {
    address: cached.ethos_address,
    profileId: profile.profileId as number,
    name: (profile.displayName as string) || `Profile ${profile.profileId}`,
    username: profile.username as string | null,
    avatarUrl: profile.avatarUrl as string,
    score: cached.score,
    stats: {
      reviewsReceived: (reviewStats?.received as { positive: number; neutral: number; negative: number }) || { positive: 0, neutral: 0, negative: 0 },
      vouchesReceived: ((vouchStats?.received as Record<string, unknown>)?.count as number) || 0,
      vouchesGiven: ((vouchStats?.given as Record<string, unknown>)?.count as number) || 0,
      xpTotal: (profile.xpTotal as number) || 0,
    },
  };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Query must be at least 2 characters' },
        { status: 400 }
      );
    }

    // FAST PATH: Search Supabase cache first
    const supabase = createServerClient();
    const queryLower = query.toLowerCase();

    // Use textSearch on the profile_data JSON for username and displayName
    const { data: cachedResults } = await supabase
      .from('ethos_users')
      .select('ethos_address, score, profile_data')
      .or(`profile_data->>username.ilike.%${queryLower}%,profile_data->>displayName.ilike.%${queryLower}%`)
      .order('score', { ascending: false })
      .limit(limit);

    if (cachedResults && cachedResults.length > 0) {
      const results: SearchResult[] = cachedResults
        .map(transformCachedToSearchResult)
        .filter((r): r is SearchResult => r !== null);

      if (results.length > 0) {
        return NextResponse.json({
          results,
          total: results.length,
          query,
          cached: true,
        });
      }
    }

    // Also check if query looks like an address
    if (query.startsWith('0x') && query.length >= 10) {
      const { data: addressMatch } = await supabase
        .from('ethos_users')
        .select('ethos_address, score, profile_data')
        .ilike('ethos_address', `${query.toLowerCase()}%`)
        .order('score', { ascending: false })
        .limit(limit);

      if (addressMatch && addressMatch.length > 0) {
        const results: SearchResult[] = addressMatch
          .map(transformCachedToSearchResult)
          .filter((r): r is SearchResult => r !== null);

        if (results.length > 0) {
          return NextResponse.json({
            results,
            total: results.length,
            query,
            cached: true,
          });
        }
      }
    }

    // SLOW PATH: Fall back to Ethos API
    const profiles = await ethosClient.searchProfiles(query, limit);

    const results: SearchResult[] = profiles
      .map(transformToSearchResult)
      .filter((r): r is SearchResult => r !== null);

    return NextResponse.json({
      results,
      total: results.length,
      query,
      cached: false,
    });
  } catch (error) {
    console.error('Error searching profiles:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
