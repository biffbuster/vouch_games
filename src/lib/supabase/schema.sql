-- ===========================================
-- Supabase Schema for Vouch Games
-- ===========================================
-- Run this in your Supabase SQL Editor to create the database schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE season_status AS ENUM ('UPCOMING', 'ACTIVE', 'COMPLETED');
CREATE TYPE activity_type AS ENUM ('REP_SCORE_INCREASE', 'VOUCH_RECEIVED', 'REVIEW_AUTHORED', 'SLASH_RECEIVED', 'SYBIL_FLAG');
CREATE TYPE snapshot_type AS ENUM ('SEASON_START', 'SEASON_END', 'DAILY');

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wallet_address TEXT UNIQUE NOT NULL,
  username TEXT,
  total_xp INTEGER DEFAULT 0,
  tier INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_total_xp ON users(total_xp);
CREATE INDEX idx_users_wallet_address ON users(wallet_address);

-- Seasons table
CREATE TABLE seasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_number INTEGER UNIQUE NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  lock_date TIMESTAMPTZ NOT NULL,
  status season_status DEFAULT 'UPCOMING',
  results_finalized BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_seasons_season_number ON seasons(season_number);
CREATE INDEX idx_seasons_status ON seasons(status);

-- Rosters table
CREATE TABLE rosters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  locked BOOLEAN DEFAULT FALSE,
  UNIQUE(user_id, season_id)
);

CREATE INDEX idx_rosters_season_id ON rosters(season_id);
CREATE INDEX idx_rosters_user_id ON rosters(user_id);

-- Roster members table
CREATE TABLE roster_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  roster_id UUID NOT NULL REFERENCES rosters(id) ON DELETE CASCADE,
  ethos_address TEXT NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 1 AND position <= 5),
  UNIQUE(roster_id, position)
);

CREATE INDEX idx_roster_members_roster_id ON roster_members(roster_id);
CREATE INDEX idx_roster_members_ethos_address ON roster_members(ethos_address);

-- Score entries table
CREATE TABLE score_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  roster_member_id UUID NOT NULL REFERENCES roster_members(id) ON DELETE CASCADE,
  activity_type activity_type NOT NULL,
  cp_earned INTEGER NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB
);

CREATE INDEX idx_score_entries_roster_member_id ON score_entries(roster_member_id);
CREATE INDEX idx_score_entries_timestamp ON score_entries(timestamp);

-- Season stats table
CREATE TABLE season_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  total_cp INTEGER DEFAULT 0,
  rank INTEGER,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, season_id)
);

CREATE INDEX idx_season_stats_season_total_cp ON season_stats(season_id, total_cp);
CREATE INDEX idx_season_stats_user_id ON season_stats(user_id);

-- Ethos users cache table
CREATE TABLE ethos_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ethos_address TEXT UNIQUE NOT NULL,
  profile_data JSONB NOT NULL,
  last_synced TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ethos_users_ethos_address ON ethos_users(ethos_address);

-- Activity snapshots table
CREATE TABLE activity_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ethos_address TEXT NOT NULL,
  season_id TEXT NOT NULL,
  rep_score INTEGER NOT NULL,
  vouch_count INTEGER NOT NULL,
  review_count INTEGER NOT NULL,
  snapshot_type snapshot_type NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_snapshots_address_season ON activity_snapshots(ethos_address, season_id);
CREATE INDEX idx_activity_snapshots_timestamp ON activity_snapshots(timestamp);

-- ===========================================
-- Row Level Security (RLS) Policies
-- ===========================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE rosters ENABLE ROW LEVEL SECURITY;
ALTER TABLE roster_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE score_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE ethos_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_snapshots ENABLE ROW LEVEL SECURITY;

-- Public read access for seasons
CREATE POLICY "Seasons are viewable by everyone" ON seasons
  FOR SELECT USING (true);

-- Public read access for season stats (leaderboard)
CREATE POLICY "Season stats are viewable by everyone" ON season_stats
  FOR SELECT USING (true);

-- Public read access for ethos users cache
CREATE POLICY "Ethos users are viewable by everyone" ON ethos_users
  FOR SELECT USING (true);

-- Users can view all users (for leaderboard)
CREATE POLICY "Users are viewable by everyone" ON users
  FOR SELECT USING (true);

-- Rosters are viewable by everyone
CREATE POLICY "Rosters are viewable by everyone" ON rosters
  FOR SELECT USING (true);

-- Roster members are viewable by everyone
CREATE POLICY "Roster members are viewable by everyone" ON roster_members
  FOR SELECT USING (true);

-- Score entries are viewable by everyone
CREATE POLICY "Score entries are viewable by everyone" ON score_entries
  FOR SELECT USING (true);

-- Activity snapshots are viewable by everyone
CREATE POLICY "Activity snapshots are viewable by everyone" ON activity_snapshots
  FOR SELECT USING (true);

-- ===========================================
-- Updated at trigger function
-- ===========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seasons_updated_at
  BEFORE UPDATE ON seasons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_season_stats_updated_at
  BEFORE UPDATE ON season_stats
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

