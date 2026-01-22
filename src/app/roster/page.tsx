'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Trophy, TrendingUp, Users, Star, Clock, Shield, Zap, X, ChevronRight } from 'lucide-react';

// All available card images
const ALL_CARD_IMAGES = [
  '/media/untrusted_card.png',
  '/media/questionable_card.png',
  '/media/known_card.png',
  '/media/reputable_card.jpeg',
  '/media/Distinguished_card.png',
  '/media/carlitosway.png',
  '/media/mmatt_card.png',
  '/media/karbon_card.png',
  '/media/thatbloom_card.png',
  '/media/alucard_card.png',
];

// Tier configuration
const TIERS = [
  { id: 'untrusted', name: 'Untrusted', color: '#DC2626', minScore: 0, maxScore: 299 },
  { id: 'questionable', name: 'Questionable', color: '#F97316', minScore: 300, maxScore: 599 },
  { id: 'known', name: 'Known', color: '#5A7A7A', minScore: 600, maxScore: 999 },
  { id: 'established', name: 'Established', color: '#3B82F6', minScore: 1000, maxScore: 1399 },
  { id: 'reputable', name: 'Reputable', color: '#2563EB', minScore: 1400, maxScore: 1799 },
  { id: 'exemplary', name: 'Exemplary', color: '#22C55E', minScore: 1800, maxScore: 2199 },
  { id: 'distinguished', name: 'Distinguished', color: '#10B981', minScore: 2200, maxScore: 3000 },
];

const getTierForScore = (score: number) => {
  return TIERS.find(t => score >= t.minScore && score <= t.maxScore) || TIERS[0];
};

// Mock user profile data
const userProfile = {
  name: 'scout_01.eth',
  address: '0x1234...5678',
  ethosScore: 1847,
  tier: 'Exemplary',
  tierColor: '#22C55E',
  vouches: 89,
  reviews: 34,
  positiveReviews: 31,
  rank: 127,
  weeklyChange: +45,
  joinedDate: 'Season 4',
  xp: 2450,
};

// Mock roster data - random cards for each player
const generateRoster = () => {
  const players = [
    { id: 1, name: 'punk6529', score: 2875, vouches: 117, weeklyChange: -19 },
    { id: 2, name: 'gmoney.eth', score: 2834, vouches: 34, weeklyChange: +34 },
    { id: 3, name: 'degenape', score: 2834, vouches: 128, weeklyChange: +37 },
    { id: 4, name: 'sassal.eth', score: 2830, vouches: 197, weeklyChange: -2 },
  ];

  return players.map((player, i) => ({
    ...player,
    cardImage: ALL_CARD_IMAGES[Math.floor(Math.random() * ALL_CARD_IMAGES.length)],
    tier: getTierForScore(player.score),
  }));
};

export default function RosterPage() {
  const [roster] = useState(generateRoster);
  const userTier = getTierForScore(userProfile.ethosScore);

  const totalRosterScore = roster.reduce((sum, p) => sum + p.score, 0);
  const totalVouches = roster.reduce((sum, p) => sum + p.vouches, 0);
  const emptySlots = 5 - roster.length;

  return (
    <div className="fixed inset-0 left-56 flex flex-col" style={{ background: '#0f0f0f' }}>
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <header
          className="px-8 py-6"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-2xl font-bold tracking-tight"
                style={{ color: '#C1C0B6' }}
              >
                My Roster
              </h1>
              <p className="text-sm mt-1" style={{ color: '#6a6a6a' }}>
                Season 7 • Roster locks in <span style={{ color: '#0052FF' }}>2d 14h 32m</span>
              </p>
            </div>
            <Link
              href="/scout"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105"
              style={{
                background: '#0052FF',
                color: '#fff',
                boxShadow: '0 4px 20px rgba(0, 82, 255, 0.3)',
              }}
            >
              <Plus className="w-4 h-4" />
              Scout Players
            </Link>
          </div>
        </header>

        {/* User Profile Section */}
        <section className="px-8 py-8">
          <div
            className="rounded-2xl p-6 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {/* Background glow */}
            <div
              className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl"
              style={{ background: userTier.color }}
            />

            <div className="relative flex items-start gap-8">
              {/* Avatar */}
              <div className="relative">
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl"
                  style={{
                    background: `linear-gradient(135deg, ${userTier.color}30 0%, ${userTier.color}10 100%)`,
                    border: `2px solid ${userTier.color}50`,
                    boxShadow: `0 0 40px ${userTier.color}30`,
                  }}
                >
                  🎮
                </div>
                <div
                  className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase"
                  style={{
                    background: userTier.color,
                    color: '#0a0a0a',
                  }}
                >
                  {userTier.name}
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold" style={{ color: '#C1C0B6' }}>
                    {userProfile.name}
                  </h2>
                  <span className="text-xs px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#6a6a6a' }}>
                    {userProfile.address}
                  </span>
                </div>

                <div className="flex items-center gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-3xl font-black"
                      style={{ color: userTier.color, fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {userProfile.ethosScore}
                    </span>
                    <span className="text-xs" style={{ color: '#6a6a6a' }}>Ethos Score</span>
                  </div>
                  <div
                    className="flex items-center gap-1 px-2 py-1 rounded-lg"
                    style={{
                      background: userProfile.weeklyChange >= 0 ? 'rgba(34, 197, 94, 0.15)' : 'rgba(220, 38, 38, 0.15)',
                      color: userProfile.weeklyChange >= 0 ? '#22C55E' : '#DC2626',
                    }}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span className="text-sm font-bold">
                      {userProfile.weeklyChange >= 0 ? '+' : ''}{userProfile.weeklyChange} this week
                    </span>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: 'Vouches', value: userProfile.vouches, icon: Shield, color: '#0052FF' },
                    { label: 'Reviews', value: `${userProfile.positiveReviews}/${userProfile.reviews}`, icon: Star, color: '#22C55E' },
                    { label: 'Global Rank', value: `#${userProfile.rank}`, icon: Trophy, color: '#C9A227' },
                    { label: 'Total XP', value: userProfile.xp.toLocaleString(), icon: Zap, color: '#F97316' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.03)' }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <stat.icon className="w-3.5 h-3.5" style={{ color: stat.color }} />
                        <span className="text-[10px] uppercase tracking-wider" style={{ color: '#6a6a6a' }}>
                          {stat.label}
                        </span>
                      </div>
                      <p
                        className="text-lg font-bold"
                        style={{ color: '#C1C0B6', fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Roster Performance */}
        <section className="px-8 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: '#C1C0B6' }}>
              Roster Performance
            </h3>
            <span className="text-xs" style={{ color: '#6a6a6a' }}>
              {roster.length}/5 slots filled
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div
              className="p-4 rounded-xl text-center"
              style={{ background: 'rgba(0, 82, 255, 0.1)', border: '1px solid rgba(0, 82, 255, 0.2)' }}
            >
              <p
                className="text-2xl font-black mb-1"
                style={{ color: '#0052FF', fontFamily: "'JetBrains Mono', monospace" }}
              >
                {totalRosterScore.toLocaleString()}
              </p>
              <p className="text-xs" style={{ color: '#6a6a6a' }}>Combined Score</p>
            </div>
            <div
              className="p-4 rounded-xl text-center"
              style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}
            >
              <p
                className="text-2xl font-black mb-1"
                style={{ color: '#10B981', fontFamily: "'JetBrains Mono', monospace" }}
              >
                {totalVouches}
              </p>
              <p className="text-xs" style={{ color: '#6a6a6a' }}>Total Vouches</p>
            </div>
            <div
              className="p-4 rounded-xl text-center"
              style={{ background: 'rgba(201, 162, 39, 0.1)', border: '1px solid rgba(201, 162, 39, 0.2)' }}
            >
              <p
                className="text-2xl font-black mb-1"
                style={{ color: '#C9A227', fontFamily: "'JetBrains Mono', monospace" }}
              >
                Top 12%
              </p>
              <p className="text-xs" style={{ color: '#6a6a6a' }}>Projected Rank</p>
            </div>
          </div>
        </section>

        {/* Roster Cards Section */}
        <section className="px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold" style={{ color: '#C1C0B6' }}>
              Your Cards
            </h3>
            <Link
              href="/scout"
              className="flex items-center gap-1 text-xs font-medium transition-colors"
              style={{ color: '#0052FF' }}
            >
              Browse marketplace
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Cards Row */}
          <div className="flex gap-4 overflow-x-auto pb-4">
            {roster.map((player, index) => (
              <div
                key={player.id}
                className="flex-shrink-0 group"
                style={{
                  animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                }}
              >
                {/* Card */}
                <div
                  className="relative w-48 rounded-xl overflow-hidden transition-all duration-300 group-hover:scale-[1.02] group-hover:-translate-y-1"
                  style={{
                    background: '#141414',
                    border: `1px solid ${player.tier.color}40`,
                    boxShadow: `0 0 30px ${player.tier.color}20, 0 20px 40px rgba(0,0,0,0.4)`,
                  }}
                >
                  {/* Glow effect */}
                  <div
                    className="absolute inset-0 opacity-30 pointer-events-none"
                    style={{
                      background: `linear-gradient(180deg, ${player.tier.color}30 0%, transparent 50%)`,
                    }}
                  />

                  {/* Card Image */}
                  <div className="relative aspect-[3/4]">
                    <img
                      src={player.cardImage}
                      alt={player.name}
                      className="w-full h-full object-cover"
                    />

                    {/* Score Badge */}
                    <div
                      className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-black"
                      style={{
                        background: 'rgba(0,0,0,0.85)',
                        border: `1px solid ${player.tier.color}`,
                        color: player.tier.color,
                        fontFamily: "'JetBrains Mono', monospace",
                        boxShadow: `0 0 10px ${player.tier.color}50`,
                      }}
                    >
                      {player.score}
                    </div>

                    {/* Tier indicator */}
                    <div
                      className="absolute top-2 left-2 w-2 h-2 rounded-full"
                      style={{
                        background: player.tier.color,
                        boxShadow: `0 0 8px ${player.tier.color}`,
                      }}
                    />

                    {/* Remove button */}
                    <button
                      className="absolute top-2 left-8 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: 'rgba(220, 38, 38, 0.8)' }}
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                </div>

                {/* Card Info Below */}
                <div className="mt-3 px-1">
                  <p className="font-semibold text-sm truncate" style={{ color: '#C1C0B6' }}>
                    {player.name}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs" style={{ color: '#6a6a6a' }}>
                      {player.vouches} vouches
                    </span>
                    <span
                      className="text-xs font-bold"
                      style={{ color: player.weeklyChange >= 0 ? '#22C55E' : '#DC2626' }}
                    >
                      {player.weeklyChange >= 0 ? '+' : ''}{player.weeklyChange}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Empty Slots */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <Link
                key={`empty-${i}`}
                href="/scout"
                className="flex-shrink-0 group"
              >
                <div
                  className="w-48 aspect-[3/4] rounded-xl flex flex-col items-center justify-center transition-all duration-300 group-hover:scale-[1.02] group-hover:border-[#0052FF50]"
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '2px dashed rgba(255,255,255,0.1)',
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors group-hover:bg-[#0052FF20]"
                    style={{ background: 'rgba(255,255,255,0.05)' }}
                  >
                    <Plus className="w-6 h-6" style={{ color: '#4a4a4a' }} />
                  </div>
                  <span className="text-xs font-medium" style={{ color: '#4a4a4a' }}>
                    Empty Slot
                  </span>
                </div>

                {/* Draft Button */}
                <div className="mt-3 px-1">
                  <button
                    className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300"
                    style={{
                      background: '#0052FF',
                      color: '#fff',
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Draft
                  </button>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Season Progress */}
        <section className="px-8 py-6 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: '#C1C0B6' }}>
              Season 7 Progress
            </h3>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: '#6a6a6a' }} />
              <span className="text-xs" style={{ color: '#6a6a6a' }}>Week 3 of 8</span>
            </div>
          </div>

          <div
            className="p-5 rounded-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs" style={{ color: '#6a6a6a' }}>Season Progress</span>
                <span className="text-xs font-bold" style={{ color: '#0052FF' }}>37.5%</span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: '37.5%',
                    background: 'linear-gradient(90deg, #0052FF, #3B82F6)',
                  }}
                />
              </div>
            </div>

            {/* Week Stats */}
            <div className="grid grid-cols-4 gap-4">
              {[
                { week: 'Week 1', points: '+87', status: 'complete' },
                { week: 'Week 2', points: '+112', status: 'complete' },
                { week: 'Week 3', points: '+45', status: 'active' },
                { week: 'Week 4', points: '—', status: 'upcoming' },
              ].map((week) => (
                <div
                  key={week.week}
                  className="text-center p-3 rounded-lg"
                  style={{
                    background: week.status === 'active' ? 'rgba(0, 82, 255, 0.1)' : 'rgba(255,255,255,0.02)',
                    border: week.status === 'active' ? '1px solid rgba(0, 82, 255, 0.3)' : '1px solid transparent',
                  }}
                >
                  <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: '#6a6a6a' }}>
                    {week.week}
                  </p>
                  <p
                    className="text-lg font-bold"
                    style={{
                      color: week.status === 'complete' ? '#22C55E' : week.status === 'active' ? '#0052FF' : '#3a3a3a',
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    {week.points}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Fixed Bottom Bar */}
      <div
        className="flex-shrink-0 px-8 py-4 flex items-center justify-between"
        style={{
          background: 'rgba(15, 15, 15, 0.95)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div>
          <p className="text-sm font-medium" style={{ color: '#C1C0B6' }}>
            {roster.length}/5 cards drafted
          </p>
          <p className="text-xs" style={{ color: '#6a6a6a' }}>
            {emptySlots > 0 ? `Draft ${emptySlots} more to compete` : 'Roster complete!'}
          </p>
        </div>
        <button
          disabled={roster.length < 5}
          className="px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300"
          style={{
            background: roster.length === 5 ? '#0052FF' : '#1a1a1a',
            color: roster.length === 5 ? '#fff' : '#4a4a4a',
            boxShadow: roster.length === 5 ? '0 4px 20px rgba(0, 82, 255, 0.3)' : 'none',
          }}
        >
          {roster.length === 5 ? 'Lock Roster' : `${emptySlots} Slots Remaining`}
        </button>
      </div>

      {/* Animations */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
