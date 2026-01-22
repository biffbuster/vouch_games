/**
 * Database types for Supabase
 * These match the schema previously defined in Prisma
 * 
 * To regenerate types from your Supabase schema:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts
 */

export type SeasonStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED';
export type ActivityType = 'REP_SCORE_INCREASE' | 'VOUCH_RECEIVED' | 'REVIEW_AUTHORED' | 'SLASH_RECEIVED' | 'SYBIL_FLAG';
export type SnapshotType = 'SEASON_START' | 'SEASON_END' | 'DAILY';

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          wallet_address: string;
          username: string | null;
          total_xp: number;
          tier: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          wallet_address: string;
          username?: string | null;
          total_xp?: number;
          tier?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          wallet_address?: string;
          username?: string | null;
          total_xp?: number;
          tier?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      seasons: {
        Row: {
          id: string;
          season_number: number;
          start_date: string;
          end_date: string;
          lock_date: string;
          status: SeasonStatus;
          results_finalized: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          season_number: number;
          start_date: string;
          end_date: string;
          lock_date: string;
          status?: SeasonStatus;
          results_finalized?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          season_number?: number;
          start_date?: string;
          end_date?: string;
          lock_date?: string;
          status?: SeasonStatus;
          results_finalized?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      rosters: {
        Row: {
          id: string;
          user_id: string;
          season_id: string;
          submitted_at: string;
          locked: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          season_id: string;
          submitted_at?: string;
          locked?: boolean;
        };
        Update: {
          id?: string;
          user_id?: string;
          season_id?: string;
          submitted_at?: string;
          locked?: boolean;
        };
      };
      roster_members: {
        Row: {
          id: string;
          roster_id: string;
          ethos_address: string;
          position: number;
        };
        Insert: {
          id?: string;
          roster_id: string;
          ethos_address: string;
          position: number;
        };
        Update: {
          id?: string;
          roster_id?: string;
          ethos_address?: string;
          position?: number;
        };
      };
      score_entries: {
        Row: {
          id: string;
          roster_member_id: string;
          activity_type: ActivityType;
          cp_earned: number;
          timestamp: string;
          metadata: Record<string, unknown> | null;
        };
        Insert: {
          id?: string;
          roster_member_id: string;
          activity_type: ActivityType;
          cp_earned: number;
          timestamp?: string;
          metadata?: Record<string, unknown> | null;
        };
        Update: {
          id?: string;
          roster_member_id?: string;
          activity_type?: ActivityType;
          cp_earned?: number;
          timestamp?: string;
          metadata?: Record<string, unknown> | null;
        };
      };
      season_stats: {
        Row: {
          id: string;
          user_id: string;
          season_id: string;
          total_cp: number;
          rank: number | null;
          xp_earned: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          season_id: string;
          total_cp?: number;
          rank?: number | null;
          xp_earned?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          season_id?: string;
          total_cp?: number;
          rank?: number | null;
          xp_earned?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      ethos_users: {
        Row: {
          id: string;
          ethos_address: string;
          profile_data: Record<string, unknown>;
          last_synced: string;
        };
        Insert: {
          id?: string;
          ethos_address: string;
          profile_data: Record<string, unknown>;
          last_synced?: string;
        };
        Update: {
          id?: string;
          ethos_address?: string;
          profile_data?: Record<string, unknown>;
          last_synced?: string;
        };
      };
      activity_snapshots: {
        Row: {
          id: string;
          ethos_address: string;
          season_id: string;
          rep_score: number;
          vouch_count: number;
          review_count: number;
          snapshot_type: SnapshotType;
          timestamp: string;
        };
        Insert: {
          id?: string;
          ethos_address: string;
          season_id: string;
          rep_score: number;
          vouch_count: number;
          review_count: number;
          snapshot_type: SnapshotType;
          timestamp?: string;
        };
        Update: {
          id?: string;
          ethos_address?: string;
          season_id?: string;
          rep_score?: number;
          vouch_count?: number;
          review_count?: number;
          snapshot_type?: SnapshotType;
          timestamp?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      season_status: SeasonStatus;
      activity_type: ActivityType;
      snapshot_type: SnapshotType;
    };
  };
}

// Helper types for easier usage
export type User = Database['public']['Tables']['users']['Row'];
export type Season = Database['public']['Tables']['seasons']['Row'];
export type Roster = Database['public']['Tables']['rosters']['Row'];
export type RosterMember = Database['public']['Tables']['roster_members']['Row'];
export type ScoreEntry = Database['public']['Tables']['score_entries']['Row'];
export type SeasonStat = Database['public']['Tables']['season_stats']['Row'];
export type EthosUser = Database['public']['Tables']['ethos_users']['Row'];
export type ActivitySnapshot = Database['public']['Tables']['activity_snapshots']['Row'];

