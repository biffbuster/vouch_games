'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, Users, Trophy, ArrowRight, TrendingUp, ChevronRight, Zap, Shield, Star, Award } from 'lucide-react';
import { AuthButton } from '@/components/auth/AuthButton';

// Ethos brand colors
const COLORS = {
  primary: '#0052FF',
  success: '#127F31',
  danger: '#B72B38',
  gold: '#C9A227',      // Gold for trophies/achievements
  neutral: '#9CA3AF',   // Light grey for neutral reviews
  text: '#C1C0B6',
  textSecondary: '#8a8a8a',
  background: '#0f0f0f',
  raised: '#1a1a1a',
};

// Ethos credibility score tiers and colors (matching Ethos.network exactly)
const SCORE_TIERS = [
  { name: 'Untrusted', minScore: 0, color: '#DC2626' },        // Red
  { name: 'Questionable', minScore: 400, color: '#F97316' },   // Orange
  { name: 'Neutral', minScore: 700, color: '#6B7280' },        // Gray
  { name: 'Known', minScore: 1000, color: '#5A7A7A' },         // Gray-teal (like the image)
  { name: 'Established', minScore: 1500, color: '#3B82F6' },   // Blue
  { name: 'Reputable', minScore: 1800, color: '#2563EB' },     // Brighter blue
  { name: 'Exemplary', minScore: 2000, color: '#22C55E' },     // Green
  { name: 'Distinguished', minScore: 2200, color: '#10B981' }, // Emerald
  { name: 'Revered', minScore: 2400, color: '#8B5CF6' },       // Purple
  { name: 'Renowned', minScore: 2600, color: '#7C3AED' },      // Violet
];

function getScoreTier(score: number): { name: string; color: string } {
  for (let i = SCORE_TIERS.length - 1; i >= 0; i--) {
    if (score >= SCORE_TIERS[i].minScore) {
      return SCORE_TIERS[i];
    }
  }
  return SCORE_TIERS[0];
}

interface WeeklyScore {
  total: number;
  breakdown: {
    vouches: number;
    positiveReviews: number;
    neutralReviews: number;
    negativeReviews: number;
  };
}

interface LeaderboardEntry {
  address: string;
  profileId: number;
  name: string;
  username: string | null;
  avatarUrl: string;
  score: number;
  rank: number;
  weeklyScore: WeeklyScore;
  stats: {
    reviewsReceived: { positive: number; neutral: number; negative: number };
    vouchesReceived: number;
  };
}

interface LeaderboardData {
  entries: LeaderboardEntry[];
  total: number;
  lastUpdated: string;
}

function getWeeklyScoreColor(score: number): string {
  if (score > 0) return COLORS.success;
  if (score < 0) return COLORS.danger;
  return COLORS.neutral;
}

function formatWeeklyScore(score: number): string {
  if (score > 0) return `+${score}`;
  return score.toString();
}

function PlayerCard({ entry }: { entry: LeaderboardEntry }) {
  const tier = getScoreTier(entry.score);
  const weeklyScore = entry.weeklyScore ?? { total: 0, breakdown: { vouches: 0, positiveReviews: 0, neutralReviews: 0, negativeReviews: 0 } };
  const weeklyScoreColor = getWeeklyScoreColor(weeklyScore.total);
  const totalReviews = entry.stats.reviewsReceived.positive + entry.stats.reviewsReceived.neutral + entry.stats.reviewsReceived.negative;
  const positivePercent = totalReviews > 0 ? Math.round((entry.stats.reviewsReceived.positive / totalReviews) * 100) : 0;

  return (
    <div className="bento-card p-5 transition-all duration-300 hover:scale-[1.01]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Avatar with tier-colored ring - matching Ethos style */}
          <div
            className="relative w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background: `conic-gradient(${tier.color} 0deg, ${tier.color} 360deg)`,
              padding: '3px',
              boxShadow: `0 0 20px ${tier.color}40, inset 0 0 10px ${tier.color}20`
            }}
          >
            <div className="w-full h-full rounded-full bg-[#1a1a1a] p-[2px]">
              <img
                src={entry.avatarUrl}
                alt={entry.name}
                className="w-full h-full rounded-full object-cover bg-[#252525]"
              />
            </div>
          </div>

          {/* Player info */}
          <div>
            <h3 className="font-semibold text-[#C1C0B6] text-base" style={{ fontFamily: "'Outfit', sans-serif" }}>
              {entry.name}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs" style={{ color: COLORS.success }}>
                ✓ {positivePercent}% positive
                <span style={{ color: COLORS.textSecondary }}> ({totalReviews} reviews)</span>
              </span>
            </div>
            <div className="text-xs mt-0.5" style={{ color: COLORS.textSecondary }}>
              {entry.stats.vouchesReceived} vouches received
            </div>
          </div>
        </div>

        {/* Score display - Ethos style */}
        <div className="text-right">
          <p className="text-xs mb-1" style={{ color: tier.color }}>{tier.name}</p>
          <p
            className="text-3xl font-bold score-display"
            style={{
              color: tier.color,
              textShadow: `0 0 20px ${tier.color}30`
            }}
          >
            {entry.score.toLocaleString()}
          </p>
          <div className="flex items-center justify-end gap-1 mt-1">
            <span
              className="text-xs px-2 py-0.5 rounded"
              style={{
                backgroundColor: `${weeklyScoreColor}20`,
                color: weeklyScoreColor
              }}
            >
              {formatWeeklyScore(weeklyScore.total)} this week
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlayerCardSkeleton() {
  return (
    <div className="bento-card p-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#2a2a2a]" />
          <div>
            <div className="h-4 w-24 bg-[#2a2a2a] rounded mb-2" />
            <div className="h-3 w-32 bg-[#2a2a2a] rounded" />
          </div>
        </div>
        <div className="text-right">
          <div className="h-6 w-16 bg-[#2a2a2a] rounded mb-2" />
          <div className="h-3 w-24 bg-[#2a2a2a] rounded" />
        </div>
      </div>
    </div>
  );
}

// Bento Scoring Section Components
function ScoringCard() {
  const scoringItems = [
    { label: 'Vouch Received', points: '+5', color: COLORS.primary, iconSrc: '/media/vouch_logo.png' },
    { label: 'Positive Review', points: '+3', color: COLORS.success, iconSrc: '/media/positive_review_logo.png' },
    { label: 'Neutral Review', points: '0', color: '#9CA3AF', iconSrc: '/media/neutral_review_logo.png' },
    { label: 'Negative Review', points: '-10', color: COLORS.danger, iconSrc: '/media/negative_review_logo.svg' },
  ];

  return (
    <div className="bento-card p-5 col-span-2 row-span-2 flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.primary }} />
        <span className="section-subtitle" style={{ color: COLORS.primary }}>Point System</span>
      </div>
      <h3 className="text-xl font-bold mb-4 section-title" style={{ color: COLORS.text }}>
        How Scoring Works
      </h3>

      <div className="grid grid-cols-2 gap-2 flex-1">
        {scoringItems.map((item) => (
          <div
            key={item.label}
            className="metric-card relative rounded-xl p-3 inner-glow flex flex-col justify-center cursor-pointer transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${item.color}15 0%, ${item.color}05 100%)`,
              border: `1px solid ${item.color}30`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 0 20px ${item.color}40, 0 0 40px ${item.color}20, inset 0 0 20px ${item.color}10`;
              e.currentTarget.style.borderColor = `${item.color}60`;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = `${item.color}30`;
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <div className="flex items-center justify-between mb-1">
              {/* Glassy icon container */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${item.color}20 0%, ${item.color}08 100%)`,
                  backdropFilter: 'blur(8px)',
                  border: `1px solid ${item.color}25`,
                  boxShadow: `0 2px 8px ${item.color}15, inset 0 1px 0 rgba(255,255,255,0.1)`,
                }}
              >
                <img
                  src={item.iconSrc}
                  alt={item.label}
                  className="w-5 h-5 object-contain"
                  style={{
                    filter: `drop-shadow(0 1px 2px ${item.color}40)`,
                  }}
                />
              </div>
              <span
                className="text-xl font-bold score-display"
                style={{ color: item.color }}
              >
                {item.points}
              </span>
            </div>
            <p className="text-xs font-medium" style={{ color: COLORS.text }}>{item.label}</p>
          </div>
        ))}
      </div>

    </div>
  );
}

function TierProgressCard() {
  const currentScore = 1450;
  const currentTier = getScoreTier(currentScore);
  const nextTierIndex = SCORE_TIERS.findIndex(t => t.minScore > currentScore);
  const nextTier = nextTierIndex !== -1 ? SCORE_TIERS[nextTierIndex] : null;
  const progress = nextTier
    ? ((currentScore - SCORE_TIERS[nextTierIndex - 1].minScore) / (nextTier.minScore - SCORE_TIERS[nextTierIndex - 1].minScore)) * 100
    : 100;

  return (
    <div className="bento-card p-5 col-span-1 row-span-1 flex flex-col">
      <div className="flex items-center gap-2 mb-2">
        <Award className="w-4 h-4" style={{ color: currentTier.color }} />
        <span className="section-subtitle" style={{ color: COLORS.textSecondary }}>Your Level</span>
      </div>

      <h4 className="text-lg font-bold" style={{ color: currentTier.color }}>
        {currentTier.name}
      </h4>
      <p className="text-xs mb-3" style={{ color: COLORS.textSecondary }}>
        {nextTier ? `${nextTier.minScore - currentScore} pts to ${nextTier.name}` : 'Max level reached'}
      </p>

      <div className="mt-auto">
        {/* Progress bar */}
        <div className="relative h-2 rounded-full bg-[#252525] overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, ${currentTier.color}, ${nextTier?.color || currentTier.color})`
            }}
          />
        </div>

        {/* Tier markers */}
        <div className="flex justify-between mt-2">
          {SCORE_TIERS.slice(0, 5).map((tier) => (
            <div
              key={tier.name}
              className="w-1.5 h-1.5 rounded-full transition-all"
              style={{
                backgroundColor: tier.minScore <= currentScore ? tier.color : '#333',
                boxShadow: tier.minScore <= currentScore ? `0 0 6px ${tier.color}50` : 'none'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniLeaderboardCard({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <div className="bento-card p-5 col-span-1 row-span-2 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4" style={{ color: COLORS.gold }} />
          <span className="section-subtitle" style={{ color: COLORS.textSecondary }}>Top Players</span>
        </div>
        <Link href="/leaderboard" className="text-xs" style={{ color: COLORS.primary }}>
          See More
        </Link>
      </div>

      <div className="space-y-2 flex-1 flex flex-col justify-between py-1">
        {entries.slice(0, 5).map((entry, i) => {
          const tier = getScoreTier(entry.score);
          const medalColors = ['#FFD700', '#C0C0C0', '#CD7F32', '#4a4a4a', '#3a3a3a'];
          return (
            <div key={entry.address} className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                style={{
                  backgroundColor: medalColors[i] || '#333',
                  color: i < 3 ? '#000' : '#999'
                }}
              >
                {i + 1}
              </span>
              {/* Avatar with tier-colored ring */}
              <div
                className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center"
                style={{
                  background: tier.color,
                  padding: '2px',
                  boxShadow: `0 0 8px ${tier.color}50`
                }}
              >
                <img
                  src={entry.avatarUrl}
                  alt={entry.name}
                  className="w-full h-full rounded-full object-cover bg-[#1a1a1a]"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium truncate" style={{ color: COLORS.text }}>
                  {entry.name}
                </p>
              </div>
              <span
                className="text-[11px] font-bold score-display"
                style={{
                  color: tier.color,
                  textShadow: `0 0 8px ${tier.color}30`
                }}
              >
                {entry.score.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeeklyActivityCard() {
  const weekData = [
    { week: 'W1', score: 120 },
    { week: 'W2', score: 180 },
    { week: 'W3', score: 150 },
    { week: 'W4', score: 220 },
    { week: 'W5', score: 190 },
    { week: 'W6', score: 280 },
    { week: 'W7', score: 245 },
  ];
  const maxScore = Math.max(...weekData.map(d => d.score));

  return (
    <div className="bento-card p-5 col-span-4 row-span-1 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4" style={{ color: COLORS.success }} />
          <span className="section-subtitle" style={{ color: COLORS.textSecondary }}>Weekly Activity</span>
        </div>
        <span className="text-[10px] px-2 py-1 rounded-full" style={{ backgroundColor: `${COLORS.success}20`, color: COLORS.success }}>
          +28% this week
        </span>
      </div>
      <p className="text-xs mb-4" style={{ color: COLORS.textSecondary }}>
        Track your roster's total points earned each week throughout the season.
      </p>

      {/* Mini chart */}
      <div className="flex items-end justify-between gap-2 flex-1 min-h-0">
        {weekData.map((data, i) => (
          <div key={data.week} className="flex-1 flex flex-col items-center gap-1 h-full">
            <div className="flex-1 w-full flex items-end">
              <div
                className="w-full rounded-t-md transition-all duration-500 hover:opacity-80"
                style={{
                  height: `${(data.score / maxScore) * 100}%`,
                  background: i === weekData.length - 1
                    ? `linear-gradient(180deg, ${COLORS.primary}, ${COLORS.primary}50)`
                    : 'linear-gradient(180deg, #3a3a3a, #2a2a2a)',
                  minHeight: '6px'
                }}
              />
            </div>
            <span className="text-[9px]" style={{ color: COLORS.textSecondary }}>{data.week}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EvaluationCard() {
  const breakdown = [
    { label: 'Vouches', value: 45, color: COLORS.primary },
    { label: 'Positive', value: 32, color: COLORS.success },
    { label: 'Neutral', value: 18, color: COLORS.neutral },
    { label: 'Negative', value: 5, color: COLORS.danger },
  ];
  const total = breakdown.reduce((acc, b) => acc + b.value, 0);

  return (
    <div className="bento-card p-5 col-span-1 row-span-1 flex flex-col">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="w-4 h-4" style={{ color: COLORS.neutral }} />
        <span className="section-subtitle" style={{ color: COLORS.textSecondary }}>Breakdown</span>
      </div>

      {/* Circular segments represented as stacked bars */}
      <div className="flex gap-0.5 h-2.5 rounded-full overflow-hidden mb-3">
        {breakdown.map((item) => (
          <div
            key={item.label}
            style={{
              width: `${(item.value / total) * 100}%`,
              backgroundColor: item.color
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-auto">
        {breakdown.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
            <span className="text-[10px]" style={{ color: COLORS.textSecondary }}>{item.label}</span>
            <span className="text-[10px] font-bold ml-auto score-display" style={{ color: item.color }}>
              {Math.round((item.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CardFanHero() {
  const cards = [
    { id: 'untrusted', src: '/media/untrusted_card.png', rotation: -16, translateX: -380, translateY: 30, zIndex: 1 },
    { id: 'questionable', src: '/media/questionable_card.png', rotation: -8, translateX: -190, translateY: 10, zIndex: 2 },
    { id: 'reputable', src: '/media/reputable_card.jpeg', rotation: 0, translateX: 0, translateY: 0, zIndex: 5 },
    { id: 'known', src: '/media/known_card.png', rotation: 8, translateX: 190, translateY: 10, zIndex: 2 },
    { id: 'distinguished', src: '/media/Distinguished_card.png', rotation: 16, translateX: 380, translateY: 30, zIndex: 1 },
  ];

  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <section className="relative pt-16 pb-32 overflow-visible">
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Section Header - Above Cards */}
      <div className="relative text-center mb-6 max-w-3xl mx-auto px-8">
        <span
          className="text-sm font-semibold uppercase tracking-[0.15em] block mb-3"
          style={{ color: COLORS.primary }}
        >
          How It Works
        </span>
        <h2
          className="text-4xl md:text-5xl font-bold mb-5 section-title"
          style={{ color: COLORS.text }}
        >
          Build Your Reputation Deck
        </h2>
        <p
          className="text-base md:text-lg leading-relaxed"
          style={{ color: COLORS.textSecondary }}
        >
          Every player holds a dynamic reputation card reflecting their Ethos credibility score.
          Scout influencers, draft your roster of 5, and compete weekly based on their on-chain reputation activity.
        </p>
      </div>

      {/* Glow effects behind cards */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ top: '150px' }}>
        <div
          className="w-[600px] h-[400px] rounded-full blur-[120px] opacity-20"
          style={{
            background: 'radial-gradient(ellipse, #0052FF 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Card Fan Container */}
      <div
        className="relative h-[560px] flex items-end justify-center mx-auto"
        style={{ perspective: '1200px', maxWidth: '1100px' }}
      >
        {cards.map((card, index) => {
          const isHovered = hoveredCard === card.id;
          const isCenter = index === 2;

          return (
            <div
              key={card.id}
              className="absolute transition-all duration-500 ease-out cursor-pointer"
              style={{
                transform: `
                  translateX(${card.translateX}px)
                  translateY(${isHovered ? card.translateY - 40 : card.translateY}px)
                  rotate(${isHovered ? card.rotation * 0.5 : card.rotation}deg)
                  scale(${isHovered ? 1.1 : isCenter ? 1.05 : 0.95})
                `,
                zIndex: isHovered ? 100 : card.zIndex,
                transformOrigin: 'bottom center',
                filter: `
                  drop-shadow(0 ${isHovered ? '40px' : '25px'} ${isHovered ? '60px' : '40px'} rgba(0, 0, 0, ${isHovered ? '0.6' : '0.5'}))
                  ${isHovered ? 'brightness(1.1)' : ''}
                `,
              }}
              onMouseEnter={() => setHoveredCard(card.id)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              {/* Card glow on hover */}
              {isHovered && (
                <div
                  className="absolute -inset-4 rounded-3xl opacity-60 blur-2xl -z-10 animate-pulse"
                  style={{
                    background: `radial-gradient(ellipse, ${
                      card.id === 'untrusted' ? '#DC2626' :
                      card.id === 'questionable' ? '#F97316' :
                      card.id === 'known' ? '#5A7A7A' :
                      card.id === 'reputable' ? '#2563EB' :
                      '#10B981'
                    }50, transparent 70%)`,
                  }}
                />
              )}

              {/* Card Image */}
              <img
                src={card.src}
                alt={card.id}
                className="w-[280px] h-auto rounded-3xl transition-all duration-300"
                style={{
                  boxShadow: isHovered
                    ? `0 0 60px ${
                        card.id === 'untrusted' ? '#DC262640' :
                        card.id === 'questionable' ? '#F9731640' :
                        card.id === 'known' ? '#5A7A7A40' :
                        card.id === 'reputable' ? '#2563EB40' :
                        '#10B98140'
                      }`
                    : 'none',
                }}
              />

              {/* Shine effect overlay */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden"
                style={{
                  background: isHovered
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(255,255,255,0.1) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 60%)',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom reflection/gradient */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, #0f0f0f 0%, transparent 100%)',
        }}
      />

      {/* Tier Colors Legend - Bottom */}
      <div className="relative text-center mt-12 mb-4">
        <div className="flex items-center justify-center gap-6 md:gap-10 flex-wrap px-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#DC2626' }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>Untrusted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#F97316' }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>Questionable</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#5A7A7A' }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>Known</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2563EB' }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>Reputable</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10B981' }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>Distinguished</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function CompetitionLogoCarousel() {
  const logos = [
    { src: '/media/vouch_name.png', label: 'Give Vouches' },
    { src: '/media/positive_name.png', label: 'Leave Reviews' },
    { src: '/media/slash_name.png', label: 'Build Trust' },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % logos.length);
        setIsTransitioning(false);
      }, 500);
    }, 3000);

    return () => clearInterval(interval);
  }, [logos.length]);

  const currentLogo = logos[currentIndex];

  return (
    <div className="flex flex-col items-center">
      {/* Large logo - no container */}
      <img
        src={currentLogo.src}
        alt={currentLogo.label}
        className="w-80 h-80 object-contain transition-all duration-500 mb-8"
        style={{
          filter: isTransitioning
            ? 'blur(20px) drop-shadow(0 12px 24px rgba(0,0,0,0.3))'
            : 'blur(0px) drop-shadow(0 12px 24px rgba(0,0,0,0.3))',
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? 'scale(0.9)' : 'scale(1)',
        }}
      />

      {/* Label */}
      <p
        className="text-2xl font-semibold transition-all duration-500"
        style={{
          color: COLORS.text,
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? 'translateY(10px)' : 'translateY(0)',
        }}
      >
        {currentLogo.label}
      </p>

      {/* Dot indicators */}
      <div className="flex gap-3 mt-8">
        {logos.map((_, i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full transition-all duration-300"
            style={{
              backgroundColor: i === currentIndex ? COLORS.primary : 'rgba(255,255,255,0.2)',
              boxShadow: i === currentIndex ? `0 0 12px ${COLORS.primary}` : 'none',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        setLoading(true);
        const response = await fetch('/api/ethos/leaderboard?limit=5');
        if (!response.ok) throw new Error('Failed to fetch leaderboard');
        const data = await response.json();
        setLeaderboard(data);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
        setError('Failed to load leaderboard data');
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.background, fontFamily: "'Outfit', sans-serif" }}>
      {/* Subtle gradient overlay */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0052FF] rounded-full opacity-[0.03] blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6] rounded-full opacity-[0.02] blur-[100px]" />
      </div>

      {/* Hero Section with Cloud Background - includes header */}
      <section className="relative mb-16 mx-8 mt-8 overflow-hidden rounded-3xl">
        {/* Cloud background image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'url(/ethos/clouds-bg.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
            opacity: 0.25,
          }}
        />
        {/* Gradient overlay for depth */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(15, 15, 15, 0.1) 0%, rgba(15, 15, 15, 0.8) 100%)',
          }}
        />
        {/* Border */}
        <div
          className="absolute inset-0 pointer-events-none rounded-3xl"
          style={{
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        />

        {/* Header */}
        <div className="relative max-w-7xl mx-auto px-8 pt-10">
          <header className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-sm transition-all duration-300 group-hover:scale-105"
                style={{
                  backgroundColor: COLORS.primary,
                  boxShadow: '0 4px 20px rgba(0, 82, 255, 0.3)'
                }}
              >
                CC
              </div>
              <span className="text-xl font-bold tracking-tight" style={{ color: COLORS.text }}>
                Clout Cup
              </span>
            </Link>

            <nav className="flex items-center gap-10">
              {['Scout', 'Roster', 'Leaderboard'].map((item) => (
                <Link
                  key={item}
                  href={`/${item.toLowerCase()}`}
                  className="text-sm font-medium transition-all duration-200 hover:text-white relative group"
                  style={{ color: COLORS.textSecondary }}
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#0052FF] transition-all duration-200 group-hover:w-full" />
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              <Link
                href="/play"
                className="px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: COLORS.primary,
                  boxShadow: '0 4px 20px rgba(0, 82, 255, 0.3)'
                }}
              >
                Play Now
              </Link>
              <AuthButton variant="nav" />
            </div>
          </header>
        </div>

        {/* Hero Content */}
        <div className="relative text-center py-24 px-10 max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-10 bento-card">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: COLORS.success }} />
            <span className="text-sm font-semibold" style={{ color: COLORS.text }}>Week 7 Live</span>
            <span className="text-sm" style={{ color: COLORS.textSecondary }}>· 3d 14h remaining</span>
          </div>

          <h1
            className="text-7xl md:text-8xl font-black mb-8 tracking-tight section-title"
            style={{
              color: COLORS.text,
              textShadow: '0 4px 30px rgba(0, 82, 255, 0.2)'
            }}
          >
            Clout Cup
          </h1>

          <p
            className="text-2xl font-medium mb-6 tracking-wide"
            style={{ color: COLORS.primary }}
          >
            Reputation, earned weekly.
          </p>

          <p
            className="text-lg max-w-2xl mx-auto mb-14 leading-relaxed"
            style={{ color: COLORS.textSecondary }}
          >
            A weekly reputation game where credibility is earned, ranked, and reset.
            Scout Ethos influencers, build your roster, and compete for the cup.
          </p>

          <div className="flex items-center justify-center gap-5">
            <Link
              href="/play"
              className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-white font-semibold text-lg transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: COLORS.primary,
                boxShadow: '0 8px 30px rgba(0, 82, 255, 0.4)'
              }}
            >
              Enter This Week
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/scout"
              className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl font-semibold text-lg transition-all duration-300 bento-card hover:scale-105"
              style={{ color: COLORS.text }}
            >
              Scout Players
            </Link>
          </div>

        </div>
      </section>

      {/* Card Fan Hero Section - pulled up */}
      <div className="-mt-20">
        <CardFanHero />
      </div>

      <div className="relative max-w-7xl mx-auto px-8 mt-32">

        {/* Bento Scoring Section */}
        <section className="mb-32">
          <div className="text-center mb-12">
            <span className="section-subtitle block mb-2" style={{ color: COLORS.primary }}>Point System</span>
            <h2 className="text-4xl font-bold section-title mb-4" style={{ color: COLORS.text }}>Scoring & Analytics</h2>
            <p className="text-base max-w-2xl mx-auto leading-relaxed" style={{ color: COLORS.textSecondary }}>
              Your weekly score is calculated based on your roster's reputation activity.
              Vouches and positive reviews earn points, while negative reviews cost you.
              Climb the tiers from Untrusted to Renowned as your credibility grows.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-4" style={{ gridTemplateRows: '140px 140px 260px' }}>
            {/* Main Scoring Card - 2x2 */}
            <ScoringCard />

            {/* Tier Progress - 1x1 */}
            <TierProgressCard />

            {/* Mini Leaderboard - 1x2 */}
            {leaderboard ? (
              <MiniLeaderboardCard entries={leaderboard.entries} />
            ) : (
              <div className="bento-card p-5 col-span-1 row-span-2 flex flex-col justify-center">
                <div className="text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-3" style={{ color: COLORS.gold }} />
                  <p className="text-sm" style={{ color: COLORS.textSecondary }}>Loading...</p>
                </div>
              </div>
            )}

            {/* Evaluation Breakdown - 1x1 */}
            <EvaluationCard />

            {/* Weekly Activity - full width bottom row */}
            <WeeklyActivityCard />
          </div>
        </section>

        {/* Weekly Competitions Section */}
        <section className="mb-32">
          <div className="text-center mb-4">
            <span className="section-subtitle block mb-2" style={{ color: COLORS.primary }}>Stay Active</span>
            <h2 className="text-4xl font-bold section-title mb-4" style={{ color: COLORS.text }}>Weekly Competitions</h2>
            <p className="text-base max-w-2xl mx-auto leading-relaxed" style={{ color: COLORS.textSecondary }}>
              Earn points by being active on Ethos. Give vouches to trusted users, leave positive reviews
              for good experiences, and build your reputation. The more active your roster, the higher you climb.
            </p>
          </div>

          {/* Animated Competition Icon - Single Logo Crossfade */}
          <CompetitionLogoCarousel />
        </section>

        {/* CTA Banner */}
        <section className="bento-card p-16 text-center mb-20 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: COLORS.primary }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: COLORS.success }} />

          <h2 className="text-5xl font-bold mb-6 section-title relative" style={{ color: COLORS.text }}>
            Ready to compete?
          </h2>
          <p className="mb-10 max-w-lg mx-auto text-lg relative" style={{ color: COLORS.textSecondary }}>
            Join the weekly competition and prove your scouting skills.
          </p>
          <Link
            href="/play"
            className="group inline-flex items-center gap-3 px-12 py-5 rounded-2xl text-white font-bold text-xl transition-all duration-300 hover:scale-105 relative"
            style={{
              backgroundColor: COLORS.primary,
              boxShadow: '0 8px 40px rgba(0, 82, 255, 0.4)'
            }}
          >
            Enter Week 7
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
          </Link>
        </section>

        {/* Footer */}
        <footer className="pt-10 border-t" style={{ borderColor: '#1f1f1f' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <span className="text-sm font-semibold" style={{ color: COLORS.textSecondary }}>Clout Cup</span>
              <span className="text-xs" style={{ color: '#4a4a4a' }}>Powered by Ethos</span>
            </div>
            <div className="flex items-center gap-8">
              {['About', 'Docs', 'Twitter', 'Discord'].map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-sm transition-all duration-200 hover:text-white"
                  style={{ color: COLORS.textSecondary }}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
