'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, Users, Trophy, Search, X, Loader2, UserPlus, CheckCircle, LogIn, ArrowLeft } from 'lucide-react';
import { usePrivy } from '@privy-io/react-auth';

// Ethos brand colors
const COLORS = {
  primary: '#0052FF',
  success: '#127F31',
  danger: '#B72B38',
  warning: '#C9A227',
  text: '#C1C0B6',
  textSecondary: '#8a8a8a',
  background: '#0f0f0f',
  raised: '#1a1a1a',
};

// Score tiers matching the homepage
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

function getScoreTier(score: number): { name: string; color: string } {
  for (let i = SCORE_TIERS.length - 1; i >= 0; i--) {
    if (score >= SCORE_TIERS[i].minScore) {
      return SCORE_TIERS[i];
    }
  }
  return SCORE_TIERS[0];
}

interface SearchResult {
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

function SearchResultCard({
  result,
  onAdd,
  isAdded
}: {
  result: SearchResult;
  onAdd: (result: SearchResult) => void;
  isAdded: boolean;
}) {
  const tier = getScoreTier(result.score);
  const totalReviews = result.stats.reviewsReceived.positive +
    result.stats.reviewsReceived.neutral +
    result.stats.reviewsReceived.negative;
  const positivePercent = totalReviews > 0
    ? Math.round((result.stats.reviewsReceived.positive / totalReviews) * 100)
    : 0;

  // Determine glow intensity based on score tier
  const isHighScore = result.score >= 1800;
  const isEliteScore = result.score >= 2200;

  return (
    <div
      className="group relative flex items-center gap-5 p-5 transition-all duration-500 ease-out cursor-pointer"
      style={{
        background: 'transparent',
      }}
    >
      {/* Hover background effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
        style={{
          background: `linear-gradient(135deg, ${tier.color}08 0%, transparent 50%, ${tier.color}05 100%)`,
          borderLeft: `2px solid ${tier.color}60`,
        }}
      />

      {/* Bottom border */}
      <div
        className="absolute bottom-0 left-5 right-5 h-px transition-all duration-300"
        style={{
          background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.06) 20%, rgba(255,255,255,0.06) 80%, transparent)`,
        }}
      />

      {/* Clickable profile link area */}
      <Link
        href={`/profile/${result.address}`}
        className="relative flex items-center gap-5 flex-1 min-w-0"
      >
        {/* Avatar with animated tier ring */}
        <div className="relative flex-shrink-0">
          {/* Outer glow for high scores */}
          {isHighScore && (
            <div
              className="absolute -inset-1 rounded-full opacity-60 blur-md animate-pulse"
              style={{
                background: `radial-gradient(circle, ${tier.color}60, transparent 70%)`,
                animationDuration: '3s',
              }}
            />
          )}
          <div
            className="relative w-14 h-14 rounded-full transition-all duration-500 group-hover:scale-110"
            style={{
              background: `linear-gradient(135deg, ${tier.color}, ${tier.color}80)`,
              padding: '2.5px',
              boxShadow: isEliteScore
                ? `0 0 25px ${tier.color}60, 0 0 50px ${tier.color}30`
                : `0 0 20px ${tier.color}40`,
            }}
          >
            <img
              src={result.avatarUrl}
              alt={result.name}
              className="w-full h-full rounded-full object-cover"
              style={{ background: '#1a1a1a' }}
            />
          </div>
          {/* Tier indicator dot */}
          <div
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-[#0f0f0f] flex items-center justify-center"
            style={{ backgroundColor: tier.color }}
          >
            {isEliteScore && (
              <span className="text-[8px] font-black text-white">★</span>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-3">
            <h4
              className="font-semibold text-[15px] truncate transition-colors duration-300 group-hover:text-white"
              style={{ color: COLORS.text, letterSpacing: '-0.01em' }}
            >
              {result.name}
            </h4>
            {result.username && (
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-md transition-all duration-300"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: COLORS.textSecondary,
                }}
              >
                @{result.username}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: COLORS.success }}
              />
              <span className="text-xs font-medium" style={{ color: COLORS.success }}>
                {positivePercent}% positive
              </span>
            </div>
            <span className="text-xs" style={{ color: COLORS.textSecondary }}>
              {result.stats.vouchesReceived} vouches · {totalReviews} reviews
            </span>
          </div>
        </div>

        {/* Score Display - Enhanced with glow */}
        <div className="relative flex-shrink-0 text-right">
          {/* Background glow for score */}
          <div
            className="absolute -inset-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-500 blur-xl"
            style={{
              background: `radial-gradient(circle, ${tier.color}30, transparent)`,
            }}
          />

          {/* Tier badge */}
          <div
            className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg mb-1.5 transition-all duration-300"
            style={{
              backgroundColor: `${tier.color}15`,
              border: `1px solid ${tier.color}30`,
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: tier.color }}
            />
            <span
              className="text-[10px] font-bold uppercase tracking-wider"
              style={{ color: tier.color }}
            >
              {tier.name}
            </span>
          </div>

          {/* Score number with dynamic glow */}
          <div className="relative">
            <p
              className="text-2xl font-black tracking-tight transition-all duration-300"
              style={{
                color: tier.color,
                fontFamily: "'JetBrains Mono', monospace",
                textShadow: isHighScore
                  ? `0 0 20px ${tier.color}80, 0 0 40px ${tier.color}40`
                  : `0 0 10px ${tier.color}40`,
                letterSpacing: '-0.02em',
              }}
            >
              {result.score.toLocaleString()}
            </p>
            {/* Animated underline glow */}
            <div
              className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full transition-all duration-500 opacity-60 group-hover:opacity-100"
              style={{
                background: `linear-gradient(90deg, transparent, ${tier.color}, transparent)`,
              }}
            />
          </div>
        </div>
      </Link>

      {/* Add button - Enhanced */}
      <button
        className="relative flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 overflow-hidden"
        style={{
          backgroundColor: isAdded ? `${COLORS.success}15` : `${COLORS.primary}10`,
          border: `1px solid ${isAdded ? COLORS.success : COLORS.primary}30`,
          boxShadow: isAdded ? `0 0 20px ${COLORS.success}20` : 'none',
        }}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          if (!isAdded) onAdd(result);
        }}
        disabled={isAdded}
      >
        {/* Button glow effect on hover */}
        <div
          className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at center, ${isAdded ? COLORS.success : COLORS.primary}20, transparent)`,
          }}
        />
        {isAdded ? (
          <CheckCircle className="w-5 h-5 relative" style={{ color: COLORS.success }} />
        ) : (
          <UserPlus className="w-5 h-5 relative transition-transform group-hover:rotate-12" style={{ color: COLORS.primary }} />
        )}
      </button>
    </div>
  );
}

function GlassySearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [roster, setRoster] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search with debounce
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/ethos/search/profiles?q=${encodeURIComponent(query)}&limit=8`);
        if (response.ok) {
          const data = await response.json();
          setResults(data.results || []);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleAddToRoster = (result: SearchResult) => {
    if (roster.length < 5 && !roster.find(r => r.address === result.address)) {
      setRoster([...roster, result]);
    }
  };

  const handleRemoveFromRoster = (address: string) => {
    setRoster(roster.filter(r => r.address !== address));
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div ref={containerRef} className="relative">
        <div
          className="relative rounded-2xl overflow-hidden transition-all duration-500"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: isOpen
              ? `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${COLORS.primary}20, inset 0 1px 0 rgba(255,255,255,0.1)`
              : '0 10px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
          }}
        >
          {/* Search input */}
          <div className="flex items-center px-6 py-5">
            <Search
              className="w-6 h-6 flex-shrink-0 transition-colors duration-300"
              style={{ color: isOpen ? COLORS.primary : COLORS.textSecondary }}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsOpen(true)}
              placeholder="Search Ethos users by name, username, or address..."
              className="flex-1 bg-transparent border-none outline-none text-base ml-4 placeholder:text-[#4a4a4a]"
              style={{ color: COLORS.text, fontFamily: "'Outfit', sans-serif" }}
            />
            {loading && (
              <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" style={{ color: COLORS.primary }} />
            )}
            {query && !loading && (
              <button
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  inputRef.current?.focus();
                }}
                className="p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" style={{ color: COLORS.textSecondary }} />
              </button>
            )}
          </div>

          {/* Results dropdown */}
          {isOpen && (query.length >= 2 || results.length > 0) && (
            <div
              className="border-t animate-in fade-in slide-in-from-top-2 duration-300"
              style={{
                borderColor: 'rgba(255,255,255,0.08)',
                background: 'linear-gradient(180deg, rgba(15,15,15,0.95) 0%, rgba(10,10,10,0.98) 100%)',
              }}
            >
              {/* Subtle shimmer overlay for premium feel */}
              <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                  background: 'linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)',
                }}
              />

              {results.length > 0 ? (
                <div className="relative max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                  {/* Results header */}
                  <div className="sticky top-0 z-10 px-6 py-3 backdrop-blur-sm" style={{
                    background: 'linear-gradient(180deg, rgba(15,15,15,0.98) 0%, rgba(15,15,15,0.9) 100%)',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                  }}>
                    <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textSecondary }}>
                      {results.length} {results.length === 1 ? 'result' : 'results'} found
                    </p>
                  </div>

                  {results.map((result, index) => (
                    <div
                      key={result.address}
                      className="animate-in fade-in slide-in-from-bottom-2"
                      style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
                    >
                      <SearchResultCard
                        result={result}
                        onAdd={handleAddToRoster}
                        isAdded={roster.some(r => r.address === result.address)}
                      />
                    </div>
                  ))}
                </div>
              ) : query.length >= 2 && !loading ? (
                <div className="relative p-10 text-center">
                  {/* Empty state with subtle animation */}
                  <div
                    className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <Search className="w-7 h-7" style={{ color: '#3a3a3a' }} />
                  </div>
                  <p className="font-medium" style={{ color: COLORS.textSecondary }}>
                    No users found for "{query}"
                  </p>
                  <p className="text-xs mt-2 max-w-xs mx-auto" style={{ color: '#4a4a4a' }}>
                    Try searching by display name, @username, or wallet address
                  </p>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Glow effect */}
        {isOpen && (
          <div
            className="absolute inset-0 -z-10 rounded-2xl opacity-50 blur-xl transition-opacity duration-500"
            style={{ background: `linear-gradient(135deg, ${COLORS.primary}30, transparent)` }}
          />
        )}
      </div>

      {/* Selected Roster */}
      {roster.length > 0 && (
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold" style={{ color: COLORS.text }}>Your Roster</h3>
              <p className="text-xs" style={{ color: COLORS.textSecondary }}>
                {roster.length}/5 players selected
              </p>
            </div>
            {roster.length === 5 && (
              <button
                className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: COLORS.primary,
                  boxShadow: `0 4px 20px ${COLORS.primary}40`
                }}
              >
                Submit Roster
              </button>
            )}
          </div>

          <div className="grid grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => {
              const player = roster[i];
              const tier = player ? getScoreTier(player.score) : null;

              return (
                <div
                  key={i}
                  className="relative aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-300"
                  style={{
                    background: player
                      ? `linear-gradient(135deg, ${tier?.color}15, ${tier?.color}05)`
                      : 'rgba(255,255,255,0.03)',
                    border: player
                      ? `2px solid ${tier?.color}40`
                      : '2px dashed rgba(255,255,255,0.1)'
                  }}
                >
                  {player ? (
                    <>
                      <button
                        onClick={() => handleRemoveFromRoster(player.address)}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        style={{ backgroundColor: COLORS.danger }}
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                      <div
                        className="w-12 h-12 rounded-full mb-2"
                        style={{
                          background: tier?.color,
                          padding: '2px',
                          boxShadow: `0 0 12px ${tier?.color}40`
                        }}
                      >
                        <img
                          src={player.avatarUrl}
                          alt={player.name}
                          className="w-full h-full rounded-full object-cover bg-[#252525]"
                        />
                      </div>
                      <p className="text-xs font-medium text-center truncate w-full px-2" style={{ color: COLORS.text }}>
                        {player.name.split(' ')[0]}
                      </p>
                      <p
                        className="text-[10px] font-bold"
                        style={{ color: tier?.color, fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {player.score}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-2">
                        <UserPlus className="w-5 h-5" style={{ color: '#4a4a4a' }} />
                      </div>
                      <p className="text-xs" style={{ color: '#4a4a4a' }}>Slot {i + 1}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PlayPage() {
  const { ready, authenticated, login } = usePrivy();

  // Show loading while Privy initializes
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.background }}>
        <div className="flex flex-col items-center">
          <Loader2 className="w-12 h-12 animate-spin mb-4" style={{ color: COLORS.primary }} />
          <p style={{ color: COLORS.textSecondary }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Show login required screen if not authenticated
  if (!authenticated) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: COLORS.background, fontFamily: "'Outfit', sans-serif" }}>
        {/* Subtle gradient overlay */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0052FF] rounded-full opacity-[0.03] blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6] rounded-full opacity-[0.02] blur-[100px]" />
        </div>

        {/* Login Required Section */}
        <section className="relative mx-8 mt-8 overflow-hidden rounded-3xl">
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
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, rgba(15, 15, 15, 0.1) 0%, rgba(15, 15, 15, 0.8) 100%)',
            }}
          />
          {/* Border */}
          <div
            className="absolute inset-0 pointer-events-none rounded-3xl"
            style={{ border: '1px solid rgba(255, 255, 255, 0.06)' }}
          />

          {/* Content */}
          <div className="relative flex flex-col items-center justify-center py-32 px-10 max-w-2xl mx-auto text-center">
            {/* Logo */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center font-black text-white text-2xl mb-8"
              style={{
                backgroundColor: COLORS.primary,
                boxShadow: `0 8px 40px ${COLORS.primary}40`
              }}
            >
              CC
            </div>

            <h1
              className="text-4xl md:text-5xl font-black mb-6 tracking-tight"
              style={{ color: COLORS.text }}
            >
              Login Required
            </h1>

            <p
              className="text-lg mb-10 leading-relaxed"
              style={{ color: COLORS.textSecondary }}
            >
              Connect your Ethos wallet to access the game. Build your roster, compete weekly, and climb the leaderboard.
            </p>

            <button
              onClick={login}
              className="group flex items-center gap-3 px-10 py-5 rounded-2xl text-white font-semibold text-lg transition-all duration-300 hover:scale-105 mb-6"
              style={{
                background: `linear-gradient(135deg, ${COLORS.primary} 0%, #0040CC 100%)`,
                boxShadow: `0 8px 30px ${COLORS.primary}40`,
              }}
            >
              <img
                src="/media/vouch_logo.png"
                alt="Ethos"
                className="w-7 h-7 object-contain"
              />
              <span>Login with Ethos</span>
              <LogIn className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 text-sm transition-all hover:gap-3"
              style={{ color: COLORS.textSecondary }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // Authenticated - show the game
  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.background, fontFamily: "'Outfit', sans-serif" }}>
      {/* Subtle gradient overlay */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0052FF] rounded-full opacity-[0.03] blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6] rounded-full opacity-[0.02] blur-[100px]" />
      </div>

      {/* Hero Section with Cloud Background */}
      <section className="relative mx-8 mt-8 overflow-hidden rounded-3xl">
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

            <Link
              href="/"
              className="px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: COLORS.text,
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              Home
            </Link>
          </header>
        </div>

        {/* Hero Content */}
        <div className="relative text-center py-16 px-10 max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8" style={{
            background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: COLORS.success }} />
            <span className="text-sm font-semibold" style={{ color: COLORS.text }}>Season 7 Active</span>
            <span className="text-sm" style={{ color: COLORS.textSecondary }}>· 2d 14h remaining</span>
          </div>

          <h1
            className="text-5xl md:text-6xl font-black mb-6 tracking-tight"
            style={{
              color: COLORS.text,
              textShadow: '0 4px 30px rgba(0, 82, 255, 0.2)'
            }}
          >
            Build Your Roster
          </h1>

          <p
            className="text-lg max-w-xl mx-auto leading-relaxed"
            style={{ color: COLORS.textSecondary }}
          >
            Search and draft Ethos influencers to compete in this week's challenge.
            Choose wisely — your roster's reputation activity determines your score.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto px-8 py-12 space-y-10">

        {/* Search Bar */}
        <GlassySearchBar />

      {/* Active Match Banner */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: `linear-gradient(135deg, ${COLORS.primary}15, ${COLORS.primary}05)`,
          border: `1px solid ${COLORS.primary}30`
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider font-medium" style={{ color: COLORS.primary }}>
              Active Match
            </p>
            <p className="text-xl font-semibold mt-1" style={{ color: COLORS.text }}>
              Season 7 - Round 4
            </p>
            <p className="text-sm" style={{ color: COLORS.textSecondary }}>
              Your roster is competing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: COLORS.text,
                border: '1px solid rgba(255,255,255,0.15)'
              }}
            >
              Deposit
            </button>
            <Link
              href="/scout"
              className="px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: COLORS.primary,
                boxShadow: `0 4px 20px ${COLORS.primary}40`
              }}
            >
              View Match
            </Link>
          </div>
        </div>
      </div>

      {/* Game Modes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Ranked Mode */}
        <div
          className="rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: `${COLORS.primary}20` }}
            >
              <Trophy className="w-7 h-7" style={{ color: COLORS.primary }} />
            </div>
            <div>
              <h3 className="font-semibold text-lg" style={{ color: COLORS.text }}>Ranked</h3>
              <p className="text-xs" style={{ color: COLORS.textSecondary }}>Weekly competition</p>
            </div>
          </div>
          <p className="text-sm mb-5" style={{ color: COLORS.textSecondary }}>
            Compete in the official weekly season. Build your roster and climb the leaderboard.
          </p>
          <div className="flex items-center gap-5 text-xs" style={{ color: COLORS.textSecondary }}>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>847 players</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>Ends in 2d 14h</span>
            </div>
          </div>
        </div>

        {/* Practice Mode */}
        <div
          className="rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            >
              <span className="text-3xl">🎯</span>
            </div>
            <div>
              <h3 className="font-semibold text-lg" style={{ color: COLORS.text }}>Practice</h3>
              <p className="text-xs" style={{ color: COLORS.textSecondary }}>No stakes</p>
            </div>
          </div>
          <p className="text-sm mb-5" style={{ color: COLORS.textSecondary }}>
            Test roster strategies without affecting your rank. Perfect for learning.
          </p>
          <div className="flex items-center gap-5 text-xs" style={{ color: COLORS.textSecondary }}>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>124 active</span>
            </div>
            <span style={{ color: COLORS.success }}>Free to play</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Matches Played', value: '12', color: COLORS.text },
          { label: 'Wins', value: '7', color: COLORS.primary },
          { label: 'Win Rate', value: '58%', color: COLORS.text },
          { label: 'Total CP', value: '+842', color: COLORS.success },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-5 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
              border: '1px solid rgba(255,255,255,0.06)'
            }}
          >
            <p
              className="text-3xl font-bold"
              style={{ color: stat.color, fontFamily: "'JetBrains Mono', monospace" }}
            >
              {stat.value}
            </p>
            <p className="text-xs mt-1" style={{ color: COLORS.textSecondary }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Matches */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
          border: '1px solid rgba(255,255,255,0.06)'
        }}
      >
        <h3 className="font-semibold mb-5" style={{ color: COLORS.text }}>Recent Matches</h3>
        <div className="space-y-3">
          {[
            { round: 3, result: 'win', cp: '+127', rank: '#12' },
            { round: 2, result: 'win', cp: '+98', rank: '#18' },
            { round: 1, result: 'loss', cp: '-23', rank: '#45' },
          ].map((match) => (
            <div
              key={match.round}
              className="flex items-center justify-between py-3 border-b last:border-0"
              style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: match.result === 'win' ? COLORS.success : COLORS.danger }}
                />
                <span className="text-sm" style={{ color: COLORS.text }}>Round {match.round}</span>
              </div>
              <div className="flex items-center gap-5">
                <span
                  className="text-sm font-semibold"
                  style={{
                    color: match.result === 'win' ? COLORS.success : COLORS.danger,
                    fontFamily: "'JetBrains Mono', monospace"
                  }}
                >
                  {match.cp} CP
                </span>
                <span className="text-sm" style={{ color: COLORS.textSecondary }}>{match.rank}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
