'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { ArrowLeft, Shield, Star, TrendingUp, Zap, ExternalLink, Copy, Check, Clock, MessageSquare, Users, AlertTriangle } from 'lucide-react';

const COLORS = {
  primary: '#0052FF',
  success: '#127F31',
  danger: '#B72B38',
  neutral: '#9CA3AF',
  gold: '#C9A227',
  text: '#C1C0B6',
  textSecondary: '#8a8a8a',
  background: '#0f0f0f',
  raised: '#1a1a1a',
};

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

function getScoreTier(score: number): { name: string; color: string; minScore: number } {
  for (let i = SCORE_TIERS.length - 1; i >= 0; i--) {
    if (score >= SCORE_TIERS[i].minScore) {
      return SCORE_TIERS[i];
    }
  }
  return SCORE_TIERS[0];
}

interface ProfileData {
  address: string;
  profileId: number;
  name: string;
  username: string | null;
  avatarUrl: string;
  description: string | null;
  score: number;
  stats: {
    reviewsReceived: { positive: number; neutral: number; negative: number };
    vouchesReceived: number;
    vouchesGiven: number;
    xpTotal: number;
  };
}

interface Activity {
  id: number;
  type: 'VOUCH' | 'REVIEW' | 'SLASH' | 'SCORE_CHANGE' | 'UNVOUCH' | 'ATTESTATION';
  timestamp: string;
  data: Record<string, unknown>;
}

interface ActivitySummary {
  profile: {
    user: {
      profileId: number;
      displayName: string;
      username: string | null;
      avatarUrl: string;
      score: number;
      xpTotal: number;
      stats: {
        review: {
          received: { positive: number; neutral: number; negative: number };
        };
        vouch: {
          received: { count: number };
          given: { count: number };
        };
      };
    };
  };
  reviews: {
    received: { positive: number; neutral: number; negative: number; total: number };
    authored: number;
  };
  vouches: { received: number; given: number };
  slashes: number;
  recentActivity: Activity[];
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'VOUCH':
      return { icon: Shield, color: COLORS.primary, label: 'Vouch Received' };
    case 'UNVOUCH':
      return { icon: Shield, color: COLORS.textSecondary, label: 'Unvouched' };
    case 'REVIEW':
      return { icon: MessageSquare, color: COLORS.success, label: 'Review' };
    case 'SLASH':
      return { icon: AlertTriangle, color: COLORS.danger, label: 'Slashed' };
    case 'SCORE_CHANGE':
      return { icon: TrendingUp, color: COLORS.gold, label: 'Score Change' };
    case 'ATTESTATION':
      return { icon: Check, color: COLORS.success, label: 'Attestation' };
    default:
      return { icon: Zap, color: COLORS.textSecondary, label: type };
  }
}

function formatTimeAgo(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 30) return date.toLocaleDateString();
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMins > 0) return `${diffMins}m ago`;
  return 'Just now';
}

export default function ProfilePage() {
  const params = useParams();
  const address = params.address as string;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [activity, setActivity] = useState<ActivitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [activityLoading, setActivityLoading] = useState(false);

  // Fetch profile first (fast - uses cache)
  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        const profileRes = await fetch(`/api/ethos/profile/${address}`);

        if (!profileRes.ok) {
          if (profileRes.status === 404) {
            setError('Profile not found');
          } else {
            throw new Error('Failed to fetch profile');
          }
          return;
        }

        const profileData = await profileRes.json();
        setProfile(profileData);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    }

    if (address) {
      fetchProfile();
    }
  }, [address]);

  // Fetch activity separately (lazy load - slower)
  useEffect(() => {
    async function fetchActivity() {
      if (!profile) return;

      try {
        setActivityLoading(true);
        const activityRes = await fetch(`/api/ethos/activity/${address}`);
        if (activityRes.ok) {
          const activityData = await activityRes.json();
          setActivity(activityData);
        }
      } catch (err) {
        console.error('Error fetching activity:', err);
      } finally {
        setActivityLoading(false);
      }
    }

    if (profile && !activity) {
      fetchActivity();
    }
  }, [profile, address, activity]);

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tier = profile ? getScoreTier(profile.score) : null;
  const totalReviews = profile
    ? profile.stats.reviewsReceived.positive + profile.stats.reviewsReceived.neutral + profile.stats.reviewsReceived.negative
    : 0;
  const positivePercent = totalReviews > 0
    ? Math.round((profile!.stats.reviewsReceived.positive / totalReviews) * 100)
    : 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.background, fontFamily: "'Outfit', sans-serif" }}>
      {/* Subtle gradient overlay */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0052FF] rounded-full opacity-[0.03] blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6] rounded-full opacity-[0.02] blur-[100px]" />
      </div>

      {/* Header */}
      <div className="relative max-w-5xl mx-auto px-8 pt-10">
        <header className="flex items-center justify-between mb-12">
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

          <Link
            href="/play"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 hover:scale-105"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              color: COLORS.text,
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Play
          </Link>
        </header>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 rounded-full border-4 border-t-transparent animate-spin mb-4" style={{ borderColor: `${COLORS.primary}40`, borderTopColor: 'transparent' }} />
            <p style={{ color: COLORS.textSecondary }}>Loading profile...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-xl font-semibold mb-2" style={{ color: COLORS.danger }}>{error}</p>
            <p style={{ color: COLORS.textSecondary }}>The address may not have an Ethos profile.</p>
            <Link
              href="/play"
              className="mt-6 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105"
              style={{ backgroundColor: COLORS.primary }}
            >
              Go Back
            </Link>
          </div>
        )}

        {/* Profile Content */}
        {profile && !loading && (
          <div className="space-y-8">
            {/* Profile Header */}
            <div
              className="rounded-3xl p-8 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              {/* Tier glow accent */}
              <div
                className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-[80px]"
                style={{ backgroundColor: tier?.color }}
              />

              <div className="relative flex items-start gap-8">
                {/* Avatar with tier ring */}
                <div
                  className="relative w-32 h-32 rounded-full flex-shrink-0"
                  style={{
                    background: `conic-gradient(${tier?.color} 0deg, ${tier?.color} 360deg)`,
                    padding: '4px',
                    boxShadow: `0 0 40px ${tier?.color}40`
                  }}
                >
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="w-full h-full rounded-full object-cover bg-[#252525]"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-4 mb-2">
                    <h1 className="text-3xl font-bold" style={{ color: COLORS.text }}>
                      {profile.name}
                    </h1>
                    {profile.username && (
                      <span className="text-lg" style={{ color: COLORS.textSecondary }}>
                        @{profile.username}
                      </span>
                    )}
                  </div>

                  {profile.description && (
                    <p className="text-sm mb-4 max-w-xl" style={{ color: COLORS.textSecondary }}>
                      {profile.description}
                    </p>
                  )}

                  {/* Address */}
                  <div className="flex items-center gap-3 mb-4">
                    <code className="text-xs px-3 py-1.5 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: COLORS.textSecondary }}>
                      {address.slice(0, 8)}...{address.slice(-6)}
                    </code>
                    <button
                      onClick={copyAddress}
                      className="p-1.5 rounded-lg transition-all hover:bg-white/10"
                    >
                      {copied ? (
                        <Check className="w-4 h-4" style={{ color: COLORS.success }} />
                      ) : (
                        <Copy className="w-4 h-4" style={{ color: COLORS.textSecondary }} />
                      )}
                    </button>
                    <a
                      href={`https://ethos.network/profile/${address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs transition-all hover:underline"
                      style={{ color: COLORS.primary }}
                    >
                      View on Ethos
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Tier badge */}
                  <div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                    style={{
                      backgroundColor: `${tier?.color}20`,
                      border: `1px solid ${tier?.color}40`
                    }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tier?.color }} />
                    <span className="text-sm font-semibold" style={{ color: tier?.color }}>{tier?.name}</span>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: COLORS.textSecondary }}>
                    Credibility Score
                  </p>
                  <p
                    className="text-6xl font-bold"
                    style={{
                      color: tier?.color,
                      fontFamily: "'JetBrains Mono', monospace",
                      textShadow: `0 0 40px ${tier?.color}40`
                    }}
                  >
                    {profile.score.toLocaleString()}
                  </p>
                  <p className="text-xs mt-2" style={{ color: COLORS.textSecondary }}>
                    {profile.stats.xpTotal.toLocaleString()} XP earned
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Vouches Received', value: profile.stats.vouchesReceived, icon: '/media/vouch_logo.png', color: COLORS.primary, isImage: true },
                { label: 'Vouches Given', value: profile.stats.vouchesGiven, icon: Shield, color: COLORS.textSecondary, isImage: false },
                { label: 'Positive Reviews', value: profile.stats.reviewsReceived.positive, icon: '/media/positive_review_logo.png', color: COLORS.success, isImage: true },
                { label: 'Negative Reviews', value: profile.stats.reviewsReceived.negative, icon: '/media/negative_review_logo.svg', color: COLORS.danger, isImage: true },
                { label: 'Reviews Authored', value: activity?.reviews.authored ?? '...', icon: MessageSquare, color: COLORS.gold, isImage: false },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    {stat.isImage ? (
                      <Image src={stat.icon as string} alt="" width={16} height={16} />
                    ) : (
                      <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                    )}
                    <span className="text-xs" style={{ color: COLORS.textSecondary }}>{stat.label}</span>
                  </div>
                  <p
                    className="text-3xl font-bold"
                    style={{ color: stat.color, fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Reviews Breakdown */}
            <div
              className="rounded-2xl p-6"
              style={{
                background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <h3 className="font-semibold mb-4" style={{ color: COLORS.text }}>Reviews Breakdown</h3>

              {/* Progress bar */}
              <div className="flex gap-1 h-4 rounded-full overflow-hidden mb-4">
                {totalReviews > 0 ? (
                  <>
                    <div
                      style={{
                        width: `${(profile.stats.reviewsReceived.positive / totalReviews) * 100}%`,
                        backgroundColor: COLORS.success
                      }}
                    />
                    <div
                      style={{
                        width: `${(profile.stats.reviewsReceived.neutral / totalReviews) * 100}%`,
                        backgroundColor: COLORS.neutral
                      }}
                    />
                    <div
                      style={{
                        width: `${(profile.stats.reviewsReceived.negative / totalReviews) * 100}%`,
                        backgroundColor: COLORS.danger
                      }}
                    />
                  </>
                ) : (
                  <div className="flex-1" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
                )}
              </div>

              {/* Legend */}
              <div className="flex items-center gap-8">
                {[
                  { label: 'Positive', value: profile.stats.reviewsReceived.positive, color: COLORS.success },
                  { label: 'Neutral', value: profile.stats.reviewsReceived.neutral, color: COLORS.neutral },
                  { label: 'Negative', value: profile.stats.reviewsReceived.negative, color: COLORS.danger },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm" style={{ color: COLORS.textSecondary }}>{item.label}</span>
                    <span className="text-sm font-semibold" style={{ color: item.color }}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            {(activityLoading || (activity && activity.recentActivity.length > 0)) && (
              <div
                className="rounded-2xl p-6"
                style={{
                  background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <Clock className="w-5 h-5" style={{ color: COLORS.primary }} />
                  <h3 className="font-semibold" style={{ color: COLORS.text }}>Recent Activity</h3>
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: COLORS.textSecondary }}>
                    {activity.recentActivity.length} events
                  </span>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {activityLoading ? (
                    // Loading skeleton
                    [...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-4 p-3 rounded-xl animate-pulse"
                        style={{ borderLeft: '3px solid rgba(255,255,255,0.1)' }}
                      >
                        <div className="w-10 h-10 rounded-lg bg-white/5" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-24 rounded bg-white/5" />
                          <div className="h-3 w-40 rounded bg-white/5" />
                        </div>
                        <div className="h-3 w-12 rounded bg-white/5" />
                      </div>
                    ))
                  ) : activity?.recentActivity ? (
                    activity.recentActivity.slice(0, 15).map((event) => {
                      const { icon: Icon, color, label } = getActivityIcon(event.type);
                      return (
                        <div
                          key={event.id}
                          className="flex items-center gap-4 p-3 rounded-xl transition-all hover:bg-white/[0.02]"
                          style={{ borderLeft: `3px solid ${color}` }}
                        >
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${color}15` }}
                          >
                            <Icon className="w-5 h-5" style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium" style={{ color: COLORS.text }}>
                              {label}
                            </p>
                            <p className="text-xs truncate" style={{ color: COLORS.textSecondary }}>
                              {event.data?.comment || event.data?.score || event.type}
                            </p>
                          </div>
                          <span className="text-xs flex-shrink-0" style={{ color: COLORS.textSecondary }}>
                            {formatTimeAgo(event.timestamp)}
                          </span>
                        </div>
                      );
                    })
                  ) : null}
                </div>
              </div>
            )}

            {/* Add to Roster CTA */}
            <div
              className="rounded-2xl p-6 text-center"
              style={{
                background: `linear-gradient(135deg, ${COLORS.primary}15, ${COLORS.primary}05)`,
                border: `1px solid ${COLORS.primary}30`
              }}
            >
              <p className="text-lg font-semibold mb-2" style={{ color: COLORS.text }}>
                Want to add this player to your roster?
              </p>
              <p className="text-sm mb-4" style={{ color: COLORS.textSecondary }}>
                Draft {profile.name} and earn points based on their weekly reputation activity.
              </p>
              <Link
                href="/play"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-semibold transition-all hover:scale-105"
                style={{
                  backgroundColor: COLORS.primary,
                  boxShadow: `0 4px 20px ${COLORS.primary}40`
                }}
              >
                Go to Draft
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
