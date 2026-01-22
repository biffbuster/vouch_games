'use client';

import { cn } from '@/lib/utils';

// Ethos brand colors
const ETHOS_BLUE = '#0052FF';
const ETHOS_POSITIVE = '#127F31';
const ETHOS_NEGATIVE = '#B72B38';
const ETHOS_VOUCH = '#1F21B6';

// Floating orbs animation - Ethos blue theme
export function FloatingOrbs({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-[#0052FF]/15 rounded-full blur-3xl animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-[#1F21B6]/15 rounded-full blur-2xl animate-float-medium" />
      <div className="absolute top-1/2 right-1/3 w-16 h-16 bg-[#0052FF]/10 rounded-full blur-xl animate-float-fast" />
    </div>
  );
}

// Grid pattern background
export function GridPattern({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden opacity-20', className)}>
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(193,192,182,0.1)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-[#0f0f0f]" />
    </div>
  );
}

// Animated gradient mesh
export function GradientMesh({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-conic from-[#0052FF]/15 via-transparent to-[#1F21B6]/10 animate-spin-slow opacity-50" />
      <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-conic from-[#1F21B6]/10 via-transparent to-[#0052FF]/5 animate-spin-reverse opacity-40" />
    </div>
  );
}

// Particle field - using deterministic positions to avoid hydration mismatch
const PARTICLE_POSITIONS = [
  { top: 12, left: 8 }, { top: 45, left: 92 }, { top: 78, left: 23 }, { top: 5, left: 67 },
  { top: 89, left: 45 }, { top: 34, left: 12 }, { top: 67, left: 78 }, { top: 23, left: 56 },
  { top: 56, left: 34 }, { top: 91, left: 89 }, { top: 15, left: 43 }, { top: 72, left: 61 },
  { top: 38, left: 95 }, { top: 82, left: 17 }, { top: 49, left: 72 }, { top: 8, left: 28 },
  { top: 63, left: 84 }, { top: 27, left: 39 }, { top: 94, left: 52 }, { top: 41, left: 6 },
];

export function ParticleField({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      {PARTICLE_POSITIONS.map((pos, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-[#C1C0B6]/20 rounded-full animate-twinkle"
          style={{
            top: `${pos.top}%`,
            left: `${pos.left}%`,
            animationDelay: `${(i * 0.15) % 3}s`,
            animationDuration: `${2 + (i % 5) * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}

// Glowing lines
export function GlowingLines({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden opacity-40', className)}>
      <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-[#0052FF]/50 to-transparent animate-pulse-slow" />
      <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-[#1F21B6]/30 to-transparent animate-pulse-slow delay-500" />
      <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#0052FF]/30 to-transparent animate-pulse-slow delay-1000" />
    </div>
  );
}

// Card stack visual
export function CardStack({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 flex items-center justify-center', className)}>
      <div className="relative w-20 h-28">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              'absolute inset-0 rounded-lg border border-white/10 bg-gradient-to-br shadow-xl transition-transform duration-500 group-hover:scale-105',
              i === 0 && 'from-[#0052FF]/30 to-[#0052FF]/10 -rotate-12 -translate-x-3 group-hover:-rotate-15 group-hover:-translate-x-4',
              i === 1 && 'from-[#1F21B6]/30 to-[#1F21B6]/10 rotate-0 z-10 group-hover:rotate-2',
              i === 2 && 'from-[#127F31]/30 to-[#127F31]/10 rotate-12 translate-x-3 group-hover:rotate-15 group-hover:translate-x-4'
            )}
          >
            <div className="absolute top-2 left-2 w-4 h-4 rounded-full bg-white/20" />
            <div className="absolute bottom-2 right-2 w-3 h-3 rounded bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Trophy/reward visual
export function TrophyGlow({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 flex items-center justify-center', className)}>
      <div className="relative">
        <div className="absolute inset-0 w-20 h-20 bg-[#C9A227]/20 rounded-full blur-2xl animate-pulse-slow" />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#C9A227]/30 to-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center shadow-lg shadow-[#C9A227]/20">
          <span className="text-2xl">🏆</span>
        </div>
      </div>
    </div>
  );
}

// Leaderboard bars visual - using Ethos colors
export function LeaderboardBars({ className }: { className?: string }) {
  return (
    <div className={cn('absolute bottom-4 left-4 right-4 flex items-end gap-1.5 h-20', className)}>
      {[40, 65, 100, 55, 80, 45, 70, 90, 60, 75].map((height, i) => (
        <div
          key={i}
          className="flex-1 bg-gradient-to-t from-[#0052FF]/40 to-[#0052FF]/10 rounded-t transition-all duration-500 group-hover:from-[#0052FF]/60 group-hover:to-[#0052FF]/20"
          style={{
            height: `${height}%`,
            transitionDelay: `${i * 50}ms`,
          }}
        />
      ))}
    </div>
  );
}

// Roster avatars
export function RosterAvatars({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 flex items-center justify-center', className)}>
      <div className="flex -space-x-3">
        {[
          'bg-gradient-to-br from-[#0052FF] to-[#1F21B6]',
          'bg-gradient-to-br from-[#127F31] to-[#0f6627]',
          'bg-gradient-to-br from-[#1F21B6] to-[#15168a]',
          'bg-gradient-to-br from-[#C9A227] to-[#a68520]',
          'bg-gradient-to-br from-[#0052FF] to-[#0042cc]',
        ].map((gradient, i) => (
          <div
            key={i}
            className={cn(
              'w-10 h-10 rounded-full border-2 border-[#0f0f0f] flex items-center justify-center text-xs font-bold text-white shadow-lg transition-transform duration-300',
              gradient,
              'group-hover:scale-110'
            )}
            style={{ transitionDelay: `${i * 50}ms`, zIndex: 5 - i }}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}

// Scout radar visual - Ethos blue
export function ScoutRadar({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 flex items-center justify-center', className)}>
      <div className="relative w-32 h-32">
        {/* Radar circles */}
        <div className="absolute inset-0 rounded-full border border-[#0052FF]/20 animate-ping-slow" />
        <div className="absolute inset-4 rounded-full border border-[#0052FF]/30" />
        <div className="absolute inset-8 rounded-full border border-[#0052FF]/40" />
        <div className="absolute inset-12 rounded-full bg-[#0052FF]/20" />
        {/* Radar sweep */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div className="absolute top-1/2 left-1/2 w-1/2 h-1 bg-gradient-to-r from-[#0052FF]/60 to-transparent origin-left animate-radar" />
        </div>
        {/* Dots */}
        <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-[#127F31] rounded-full animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-1.5 h-1.5 bg-[#0052FF] rounded-full animate-pulse delay-300" />
      </div>
    </div>
  );
}

// Scoring demo background - shows different score types
export function ScoringBackground({ className }: { className?: string }) {
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      {/* Floating score indicators */}
      <div className="absolute top-1/4 left-1/4 w-8 h-8 rounded-lg bg-[#127F31]/20 border border-[#127F31]/30 flex items-center justify-center animate-float-slow">
        <span className="text-[#127F31] text-xs font-bold">+3</span>
      </div>
      <div className="absolute top-1/3 right-1/4 w-8 h-8 rounded-lg bg-[#B72B38]/20 border border-[#B72B38]/30 flex items-center justify-center animate-float-medium">
        <span className="text-[#B72B38] text-xs font-bold">-5</span>
      </div>
      <div className="absolute bottom-1/3 left-1/3 w-8 h-8 rounded-lg bg-[#1F21B6]/20 border border-[#1F21B6]/30 flex items-center justify-center animate-float-fast">
        <span className="text-[#1F21B6] text-xs font-bold">+5</span>
      </div>
      <div className="absolute bottom-1/4 right-1/3 w-8 h-8 rounded-lg bg-[#40443F]/20 border border-[#40443F]/30 flex items-center justify-center animate-float-slow" style={{ animationDelay: '1s' }}>
        <span className="text-[#6b6b6b] text-xs font-bold">0</span>
      </div>
    </div>
  );
}
