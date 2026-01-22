'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, TrendingUp, Users, Star, Zap, Crown, Medal, Award, ChevronUp, ChevronDown, Search, Filter } from 'lucide-react';

const SCORE_TIERS = [
  { name: 'Untrusted', minScore: 0, color: '#DC2626' },
  { name: 'Questionable', minScore: 400, color: '#F97316' },
  { name: 'Neutral', minScore: 700, color: '#6B7280' },
  { name: 'Known', minScore: 1000, color: '#5A7A7A' },
  { name: 'Established', minScore: 1500, color: '#3B82F6' },
  { name: 'Reputable', minScore: 1800, color: '#2563EB' },
  { name: 'Exemplary', minScore: 2000, color: '#22C55E' },
  { name: 'Distinguished', minScore: 2200, color: '#10B981' },
  { name: 'Revered', minScore: 2400, color: '#8B5CF6' },
  { name: 'Renowned', minScore: 2600, color: '#7C3AED' },
];

function getScoreTier(score: number) {
  for (let i = SCORE_TIERS.length - 1; i >= 0; i--) {
    if (score >= SCORE_TIERS[i].minScore) {
      return SCORE_TIERS[i];
    }
  }
  return SCORE_TIERS[0];
}

interface LeaderboardUser {
  profileId: number;
  address: string | null;
  name: string;
  username: string | null;
  avatarUrl: string;
  score: number;
  xpTotal: number;
  stats: {
    reviewsReceived: {
      positive: number;
      neutral: number;
      negative: number;
      total: number;
    };
    vouchesReceived: number;
    vouchesGiven: number;
  };
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'top-score' | 'most-active'>('top-score');
  const [totalProfiles, setTotalProfiles] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        setLoading(true);
        const response = await fetch(`/api/ethos/analytics?type=${sortBy}&limit=50`);
        if (response.ok) {
          const data = await response.json();
          setUsers(data.users);
          setTotalProfiles(data.totalProfiles);
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [sortBy]);

  const top3 = users.slice(0, 3);
  const rest = users.slice(3);

  const filteredRest = searchQuery
    ? rest.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : rest;

  const avgScore = users.length > 0 ? Math.round(users.reduce((sum, u) => sum + u.score, 0) / users.length) : 0;
  const totalVouches = users.reduce((sum, u) => sum + u.stats.vouchesReceived, 0);
  const totalReviews = users.reduce((sum, u) => sum + u.stats.reviewsReceived.total, 0);

  return (
    <div className="fixed inset-0 left-56 flex flex-col" style={{ background: '#0f0f0f' }}>
      {/* Header */}
      <header
        className="flex-shrink-0 px-8 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#C1C0B6' }}>
              Leaderboard
            </h1>
            <p className="text-sm mt-1" style={{ color: '#6a6a6a' }}>
              Top players from {totalProfiles.toLocaleString()} active Ethos profiles
            </p>
          </div>

          {/* Sort Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortBy('top-score')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300"
              style={{
                background: sortBy === 'top-score' ? '#0052FF' : 'rgba(255,255,255,0.05)',
                color: sortBy === 'top-score' ? '#fff' : '#6a6a6a',
                border: sortBy === 'top-score' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <Trophy className="w-4 h-4" />
              Top Score
            </button>
            <button
              onClick={() => setSortBy('most-active')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300"
              style={{
                background: sortBy === 'most-active' ? '#0052FF' : 'rgba(255,255,255,0.05)',
                color: sortBy === 'most-active' ? '#fff' : '#6a6a6a',
                border: sortBy === 'most-active' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <TrendingUp className="w-4 h-4" />
              Most Active
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32">
            <div
              className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin mb-4"
              style={{ borderColor: 'rgba(0, 82, 255, 0.3)', borderTopColor: '#0052FF' }}
            />
            <p className="text-sm" style={{ color: '#6a6a6a' }}>Loading leaderboard...</p>
          </div>
        )}

        {!loading && users.length > 0 && (
          <>
            {/* Top 3 Podium */}
            <section className="px-8 py-10">
              <div className="flex justify-center items-end gap-8">
                {/* 2nd Place */}
                {top3[1] && (
                  <Link href={`/profile/${top3[1].address}`} className="text-center group">
                    <div className="relative">
                      <div
                        className="w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, ${getScoreTier(top3[1].score).color}30 0%, ${getScoreTier(top3[1].score).color}10 100%)`,
                          border: `2px solid ${getScoreTier(top3[1].score).color}50`,
                          boxShadow: `0 0 40px ${getScoreTier(top3[1].score).color}30`,
                        }}
                      >
                        <img
                          src={top3[1].avatarUrl}
                          alt={top3[1].name}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                      </div>
                      <div
                        className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: '#A8A8A8', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                      >
                        <span className="text-sm font-black text-black">2</span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold truncate max-w-28 mx-auto" style={{ color: '#C1C0B6' }}>
                      {top3[1].name}
                    </p>
                    <p
                      className="text-xl font-black mt-1"
                      style={{ color: getScoreTier(top3[1].score).color, fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {top3[1].score.toLocaleString()}
                    </p>
                    <p className="text-xs mt-1" style={{ color: '#6a6a6a' }}>
                      {top3[1].stats.vouchesReceived} vouches
                    </p>
                  </Link>
                )}

                {/* 1st Place */}
                {top3[0] && (
                  <Link href={`/profile/${top3[0].address}`} className="text-center -mt-8 group">
                    <div className="relative">
                      <div
                        className="w-32 h-32 mx-auto rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, #C9A22730 0%, #C9A22710 100%)`,
                          border: `3px solid #C9A22770`,
                          boxShadow: `0 0 60px #C9A22740, 0 0 100px #C9A22720`,
                        }}
                      >
                        <img
                          src={top3[0].avatarUrl}
                          alt={top3[0].name}
                          className="w-28 h-28 rounded-xl object-cover"
                        />
                      </div>
                      <div
                        className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #C9A227, #F4D03F)', boxShadow: '0 4px 20px rgba(201, 162, 39, 0.5)' }}
                      >
                        <Crown className="w-5 h-5 text-black" />
                      </div>
                    </div>
                    <p className="text-base font-bold truncate max-w-32 mx-auto" style={{ color: '#C1C0B6' }}>
                      {top3[0].name}
                    </p>
                    <p
                      className="text-2xl font-black mt-1"
                      style={{ color: '#C9A227', fontFamily: "'JetBrains Mono', monospace", textShadow: '0 0 20px rgba(201, 162, 39, 0.5)' }}
                    >
                      {top3[0].score.toLocaleString()}
                    </p>
                    <p className="text-xs mt-1" style={{ color: '#6a6a6a' }}>
                      {top3[0].stats.vouchesReceived} vouches
                    </p>
                  </Link>
                )}

                {/* 3rd Place */}
                {top3[2] && (
                  <Link href={`/profile/${top3[2].address}`} className="text-center group">
                    <div className="relative">
                      <div
                        className="w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, ${getScoreTier(top3[2].score).color}30 0%, ${getScoreTier(top3[2].score).color}10 100%)`,
                          border: `2px solid ${getScoreTier(top3[2].score).color}50`,
                          boxShadow: `0 0 40px ${getScoreTier(top3[2].score).color}30`,
                        }}
                      >
                        <img
                          src={top3[2].avatarUrl}
                          alt={top3[2].name}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                      </div>
                      <div
                        className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: '#CD7F32', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                      >
                        <span className="text-sm font-black text-black">3</span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold truncate max-w-28 mx-auto" style={{ color: '#C1C0B6' }}>
                      {top3[2].name}
                    </p>
                    <p
                      className="text-xl font-black mt-1"
                      style={{ color: getScoreTier(top3[2].score).color, fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {top3[2].score.toLocaleString()}
                    </p>
                    <p className="text-xs mt-1" style={{ color: '#6a6a6a' }}>
                      {top3[2].stats.vouchesReceived} vouches
                    </p>
                  </Link>
                )}
              </div>
            </section>

            {/* Stats Summary */}
            <section className="px-8 pb-6">
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Total Players', value: totalProfiles, icon: Users, color: '#0052FF' },
                  { label: 'Avg Score', value: avgScore, icon: Star, color: '#C9A227' },
                  { label: 'Total Vouches', value: totalVouches, icon: Zap, color: '#10B981' },
                  { label: 'Total Reviews', value: totalReviews, icon: TrendingUp, color: '#8B5CF6' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-4 rounded-xl text-center"
                    style={{
                      background: `${stat.color}10`,
                      border: `1px solid ${stat.color}20`,
                    }}
                  >
                    <stat.icon className="w-5 h-5 mx-auto mb-2" style={{ color: stat.color }} />
                    <p
                      className="text-xl font-black"
                      style={{ color: stat.color, fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {stat.value.toLocaleString()}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: '#6a6a6a' }}>
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Leaderboard Table */}
            <section className="px-8 pb-8">
              {/* Search */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold" style={{ color: '#C1C0B6' }}>
                  All Rankings
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#4a4a4a' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search players..."
                    className="pl-9 pr-4 py-2 rounded-lg text-sm w-64 focus:outline-none"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#C1C0B6',
                    }}
                  />
                </div>
              </div>

              <div
                className="rounded-xl overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {/* Table Header */}
                <div
                  className="grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: '#6a6a6a', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <div className="col-span-1">Rank</div>
                  <div className="col-span-4">Player</div>
                  <div className="col-span-2 text-right">Score</div>
                  <div className="col-span-2 text-right">Vouches</div>
                  <div className="col-span-2 text-right">Reviews</div>
                  <div className="col-span-1 text-right">Tier</div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-white/[0.03]">
                  {filteredRest.map((user, index) => {
                    const tier = getScoreTier(user.score);
                    const rank = index + 4;
                    return (
                      <Link
                        key={user.profileId}
                        href={`/profile/${user.address}`}
                        className="grid grid-cols-12 gap-4 px-5 py-4 items-center transition-all duration-200 hover:bg-white/[0.03] group"
                      >
                        <div className="col-span-1">
                          <span
                            className="text-sm font-bold"
                            style={{ color: rank <= 10 ? '#C9A227' : '#6a6a6a' }}
                          >
                            #{rank}
                          </span>
                        </div>
                        <div className="col-span-4 flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex-shrink-0 overflow-hidden transition-transform group-hover:scale-105"
                            style={{
                              border: `2px solid ${tier.color}50`,
                              boxShadow: `0 0 12px ${tier.color}20`,
                            }}
                          >
                            <img
                              src={user.avatarUrl}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="text-sm font-medium group-hover:text-white transition-colors" style={{ color: '#C1C0B6' }}>
                              {user.name}
                            </p>
                            {user.username && (
                              <p className="text-xs" style={{ color: '#4a4a4a' }}>
                                @{user.username}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="col-span-2 text-right">
                          <span
                            className="text-sm font-black"
                            style={{ color: tier.color, fontFamily: "'JetBrains Mono', monospace" }}
                          >
                            {user.score.toLocaleString()}
                          </span>
                        </div>
                        <div className="col-span-2 text-right">
                          <span className="text-sm" style={{ color: '#8a8a8a' }}>
                            {user.stats.vouchesReceived}
                          </span>
                        </div>
                        <div className="col-span-2 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-medium" style={{ color: '#22C55E' }}>
                              +{user.stats.reviewsReceived.positive}
                            </span>
                            <span className="text-xs" style={{ color: '#6a6a6a' }}>
                              {user.stats.reviewsReceived.neutral}
                            </span>
                            <span className="text-xs font-medium" style={{ color: '#DC2626' }}>
                              -{user.stats.reviewsReceived.negative}
                            </span>
                          </div>
                        </div>
                        <div className="col-span-1 text-right">
                          <span
                            className="text-[10px] px-2 py-1 rounded-full font-semibold uppercase tracking-wide"
                            style={{
                              background: `${tier.color}20`,
                              color: tier.color,
                            }}
                          >
                            {tier.name.slice(0, 4)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {filteredRest.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-sm" style={{ color: '#4a4a4a' }}>No players found</p>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {!loading && users.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32">
            <Trophy className="w-12 h-12 mb-4" style={{ color: '#2a2a2a' }} />
            <p className="text-sm" style={{ color: '#4a4a4a' }}>No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
