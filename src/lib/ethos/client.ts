/**
 * Ethos Network API Client
 * Base URL: https://api.ethos.network/api/v2
 * Required Header: X-Ethos-Client: repdraft@1.0
 */

export interface EthosUser {
  id: number;
  address: string;
  profileId?: number;
  createdAt: string;
}

export interface EthosScore {
  score: number;
  address: string;
}

export interface Vouch {
  id: number;
  authorProfileId: number;
  subjectProfileId: number;
  createdAt: string;
  comment?: string;
  archived: boolean;
}

export interface Review {
  id: number;
  authorProfileId: number;
  subjectProfileId: number;
  content: string;
  rating?: number;
  createdAt: string;
}

export interface Activity {
  id: number;
  type: 'VOUCH' | 'REVIEW' | 'SLASH' | 'SCORE_CHANGE' | 'UNVOUCH' | 'ATTESTATION';
  timestamp: string;
  data: Record<string, unknown>;
}

export interface DetailedReview {
  id: number;
  archived: boolean;
  score: 'positive' | 'neutral' | 'negative';
  comment: string;
  metadata: string;
  createdAt: number;
  author: {
    userkey: string;
    profileId: number | null;
  };
  subject: {
    userkey: string;
    profileId: number | null;
  };
  events: Array<{
    txHash: string;
    type: string;
  }>;
}

export interface DetailedVouch {
  id: number;
  archived: boolean;
  unhealthy: boolean;
  balance: string;
  withdrawableBalance: string;
  authorProfileId: number;
  subjectProfileId: number;
  comment: string;
  createdAt: number;
  activityCheckpoints: {
    vouchedAt: number;
    unvouchedAt: number | null;
    slashedAt: number | null;
  };
}

export interface Slash {
  id: number;
  authorProfileId: number;
  subjectProfileId: number;
  createdAt: number;
  metadata: string;
}

export interface UserStats {
  address: string;
  score: number;
  vouchesReceivedCount: number;
  vouchesGivenCount: number;
  reviewsAuthoredCount: number;
}

export interface EthosSearchUser {
  id: number;
  profileId: number | null;
  displayName: string;
  username: string | null;
  avatarUrl: string;
  description: string | null;
  score: number;
  primaryAddress: string | null;
}

export interface EthosProfileUser {
  id: number;
  profileId: number;
  displayName: string;
  username: string | null;
  avatarUrl: string;
  description: string | null;
  score: number;
  status: string;
  userkeys: string[];
  xpTotal: number;
  stats: {
    review: {
      received: {
        negative: number;
        neutral: number;
        positive: number;
      };
    };
    vouch: {
      given: { amountWeiTotal: string; count: number };
      received: { amountWeiTotal: string; count: number };
    };
  };
}

export interface EthosProfileEntry {
  profile: {
    id: number;
    archived: boolean;
    createdAt: number;
    updatedAt: number;
    invitesAvailable: number;
    invitedBy: number | null;
  };
  user: EthosProfileUser;
}

export interface ProfilesResponse {
  values: EthosProfileEntry[];
  total: number;
  limit: number;
  offset: number;
}

class EthosClient {
  private baseUrl = 'https://api.ethos.network/api/v2';
  private headers = {
    'X-Ethos-Client': 'repdraft@1.0',
    'Content-Type': 'application/json',
  };

  private async fetch<T>(endpoint: string, options?: RequestInit, retries = 3): Promise<T | null> {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...options,
          signal: controller.signal,
          headers: {
            ...this.headers,
            ...options?.headers,
          },
        });

        clearTimeout(timeoutId);

        // Return null for 404s (user/data not found)
        if (response.status === 404) {
          return null;
        }

        if (!response.ok) {
          throw new Error(`Ethos API error: ${response.status} ${response.statusText}`);
        }

        return response.json();
      } catch (error) {
        const isLastAttempt = attempt === retries - 1;
        if (isLastAttempt) {
          console.error(`Ethos API failed after ${retries} attempts:`, error);
          throw error;
        }
        // Wait before retry with exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    return null;
  }

  /**
   * Get user profile by Ethereum address
   */
  async getUserByAddress(address: string): Promise<EthosUser | null> {
    try {
      return await this.fetch<EthosUser>(`/users/by/address/${address}`);
    } catch {
      return null;
    }
  }

  /**
   * Get credibility score for an address
   */
  async getScore(address: string): Promise<EthosScore | null> {
    return this.fetch<EthosScore>(`/score/address?address=${address}`);
  }

  /**
   * Get vouches received by a user
   */
  async getVouchesReceived(address: string): Promise<Vouch[]> {
    const data = await this.fetch<{ values: Vouch[] }>(
      `/vouches?subjectUserkey=address:${address}`
    );
    return data?.values || [];
  }

  /**
   * Get vouches given by a user
   */
  async getVouchesGiven(address: string): Promise<Vouch[]> {
    const data = await this.fetch<{ values: Vouch[] }>(
      `/vouches?authorUserkey=address:${address}`
    );
    return data?.values || [];
  }

  /**
   * Get reviews authored by a user
   */
  async getReviewsAuthored(address: string): Promise<Review[]> {
    const data = await this.fetch<{ values: Review[] }>(
      `/reviews?authorUserkey=address:${address}`
    );
    return data?.values || [];
  }

  /**
   * Get reviews received by a user
   */
  async getReviewsReceived(address: string): Promise<Review[]> {
    const data = await this.fetch<{ values: Review[] }>(
      `/reviews?subjectUserkey=address:${address}`
    );
    return data?.values || [];
  }

  /**
   * Get activities for a user
   */
  async getActivities(
    address: string,
    options?: { limit?: number; offset?: number }
  ): Promise<Activity[]> {
    const params = new URLSearchParams();
    params.append('userkey', `address:${address}`);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: Activity[] }>(
      `/activities?${params}`
    );
    return data?.values || [];
  }

  /**
   * Get complete user stats with all data aggregated
   */
  async getUserStats(address: string): Promise<UserStats | null> {
    const [scoreData, vouchesReceived, vouchesGiven, reviews] = await Promise.all([
      this.getScore(address),
      this.getVouchesReceived(address),
      this.getVouchesGiven(address),
      this.getReviewsAuthored(address),
    ]);

    // If we can't get the score, the user doesn't exist on Ethos
    if (!scoreData) {
      return null;
    }

    return {
      address,
      score: scoreData.score,
      vouchesReceivedCount: vouchesReceived.filter(v => !v.archived).length,
      vouchesGivenCount: vouchesGiven.filter(v => !v.archived).length,
      reviewsAuthoredCount: reviews.length,
    };
  }

  /**
   * Safely fetch with retries and exponential backoff
   */
  async safeGetUserStats(address: string, retries = 3): Promise<UserStats | null> {
    for (let i = 0; i < retries; i++) {
      try {
        return await this.getUserStats(address);
      } catch (error) {
        if (i === retries - 1) {
          console.error('Ethos API failed after retries:', error);
          return null;
        }
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }
    return null;
  }

  /**
   * Get recent profiles from Ethos
   */
  async getRecentProfiles(options?: { limit?: number; offset?: number }): Promise<ProfilesResponse | null> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    return this.fetch<ProfilesResponse>(`/profiles/recent?${params}`);
  }

  /**
   * Get profiles by addresses or IDs
   */
  async getProfiles(options: {
    addresses?: string[];
    ids?: number[];
    limit?: number;
    offset?: number;
  }): Promise<ProfilesResponse | null> {
    const body: Record<string, unknown> = {};
    if (options.addresses) body.addresses = options.addresses;
    if (options.ids) body.ids = options.ids;
    if (options.limit) body.limit = options.limit;
    if (options.offset) body.offset = options.offset;

    const response = await fetch(`${this.baseUrl}/profiles`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });

    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Ethos API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get profile stats (total active profiles, invites available)
   */
  async getProfileStats(): Promise<{ activeProfiles: number; invitesAvailable: number } | null> {
    return this.fetch<{ activeProfiles: number; invitesAvailable: number }>('/profiles/stats');
  }

  /**
   * Search users using the official Ethos search endpoint
   */
  async searchUsers(query: string, limit = 20, offset = 0): Promise<{ values: EthosSearchUser[]; total: number }> {
    const params = new URLSearchParams();
    params.append('query', query);
    params.append('limit', Math.min(limit, 50).toString());
    if (offset > 0) params.append('offset', offset.toString());

    const data = await this.fetch<{ values: EthosSearchUser[]; total: number; limit: number; offset: number }>(
      `/users/search?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Search profiles by query (uses official search endpoint)
   */
  async searchProfiles(query: string, limit = 10): Promise<EthosProfileEntry[]> {
    // Use the official search endpoint
    const searchResult = await this.searchUsers(query, limit);
    if (!searchResult.values.length) return [];

    // Get full profile data for the search results
    const profileIds = searchResult.values.map(u => u.profileId).filter(Boolean) as number[];
    if (profileIds.length === 0) return [];

    const profiles = await this.getProfiles({ ids: profileIds, limit });
    return profiles?.values || [];
  }

  /**
   * Get profile by username
   */
  async getProfileByUsername(username: string): Promise<EthosProfileEntry | null> {
    const user = await this.fetch<EthosSearchUser>(`/user/by/username/${encodeURIComponent(username)}`);
    if (!user?.profileId) return null;

    const profiles = await this.getProfiles({ ids: [user.profileId] });
    return profiles?.values?.[0] || null;
  }

  /**
   * Get user by address with full profile data
   */
  async getFullUserProfile(address: string): Promise<EthosProfileEntry | null> {
    // First get the user to find their profile ID
    const user = await this.fetch<EthosSearchUser>(`/user/by/address/${address}`);
    if (!user?.profileId) return null;

    // Then get the full profile
    const profiles = await this.getProfiles({ ids: [user.profileId] });
    return profiles?.values?.[0] || null;
  }

  /**
   * Get detailed reviews for a user (received)
   */
  async getDetailedReviewsReceived(
    address: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ values: DetailedReview[]; total: number }> {
    const params = new URLSearchParams();
    params.append('subject', `address:${address}`);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: DetailedReview[]; total: number }>(
      `/reviews?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Get detailed reviews authored by a user
   */
  async getDetailedReviewsAuthored(
    address: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ values: DetailedReview[]; total: number }> {
    const params = new URLSearchParams();
    params.append('author', `address:${address}`);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: DetailedReview[]; total: number }>(
      `/reviews?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Get detailed vouches received by a user
   */
  async getDetailedVouchesReceived(
    address: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ values: DetailedVouch[]; total: number }> {
    const params = new URLSearchParams();
    params.append('subjectProfileId', address);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: DetailedVouch[]; total: number }>(
      `/vouches?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Get detailed vouches given by a user
   */
  async getDetailedVouchesGiven(
    address: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ values: DetailedVouch[]; total: number }> {
    const params = new URLSearchParams();
    params.append('authorProfileId', address);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: DetailedVouch[]; total: number }>(
      `/vouches?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Get slashes for a user
   */
  async getSlashesReceived(
    profileId: number,
    options?: { limit?: number; offset?: number }
  ): Promise<{ values: Slash[]; total: number }> {
    const params = new URLSearchParams();
    params.append('subjectProfileId', profileId.toString());
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const data = await this.fetch<{ values: Slash[]; total: number }>(
      `/slashes?${params}`
    );
    return data || { values: [], total: 0 };
  }

  /**
   * Get comprehensive user activity summary
   */
  async getUserActivitySummary(address: string): Promise<{
    profile: EthosProfileEntry | null;
    reviews: {
      received: { positive: number; neutral: number; negative: number; total: number };
      authored: number;
    };
    vouches: { received: number; given: number };
    slashes: number;
    recentActivity: Activity[];
  } | null> {
    const profile = await this.getFullUserProfile(address);
    if (!profile) return null;

    const [
      reviewsReceived,
      reviewsAuthored,
      recentActivity
    ] = await Promise.all([
      this.getDetailedReviewsReceived(address, { limit: 100 }),
      this.getDetailedReviewsAuthored(address, { limit: 100 }),
      this.getActivities(address, { limit: 50 }),
    ]);

    const reviewBreakdown = {
      positive: reviewsReceived.values.filter(r => r.score === 'positive' && !r.archived).length,
      neutral: reviewsReceived.values.filter(r => r.score === 'neutral' && !r.archived).length,
      negative: reviewsReceived.values.filter(r => r.score === 'negative' && !r.archived).length,
      total: reviewsReceived.values.filter(r => !r.archived).length,
    };

    return {
      profile,
      reviews: {
        received: reviewBreakdown,
        authored: reviewsAuthored.values.filter(r => !r.archived).length,
      },
      vouches: {
        received: profile.user.stats.vouch.received.count,
        given: profile.user.stats.vouch.given.count,
      },
      slashes: 0, // Will be populated if user has profileId
      recentActivity,
    };
  }

  /**
   * Get top users by score
   */
  async getTopUsersByScore(limit = 50): Promise<EthosProfileEntry[]> {
    const profiles = await this.getRecentProfiles({ limit: 200 });
    if (!profiles?.values) return [];

    return profiles.values
      .sort((a, b) => b.user.score - a.user.score)
      .slice(0, limit);
  }

  /**
   * Get most active users (by reviews authored)
   */
  async getMostActiveReviewers(limit = 50): Promise<EthosProfileEntry[]> {
    const profiles = await this.getRecentProfiles({ limit: 200 });
    if (!profiles?.values) return [];

    return profiles.values
      .sort((a, b) => {
        const aReviews = a.user.stats.review.received.positive +
                         a.user.stats.review.received.neutral +
                         a.user.stats.review.received.negative;
        const bReviews = b.user.stats.review.received.positive +
                         b.user.stats.review.received.neutral +
                         b.user.stats.review.received.negative;
        return bReviews - aReviews;
      })
      .slice(0, limit);
  }
}

// Export singleton instance
export const ethosClient = new EthosClient();
