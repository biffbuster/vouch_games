'use client';

import { cn } from '@/lib/utils';

// Clout Cup Logo - Two interlocking Cs forming a trophy shape
export function CloutCupLogo({ className, size = 'default' }: { className?: string; size?: 'sm' | 'default' | 'lg' | 'xl' | 'hero' }) {
  const sizes = {
    sm: 'w-8 h-8',
    default: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    hero: 'w-32 h-32',
  };

  return (
    <div className={cn('relative', sizes[size], className)}>
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="cupGradientGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="50%" stopColor="#FFA500" />
            <stop offset="100%" stopColor="#FF8C00" />
          </linearGradient>
          <linearGradient id="cupGradientBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0052FF" />
            <stop offset="50%" stopColor="#3B7FFF" />
            <stop offset="100%" stopColor="#0052FF" />
          </linearGradient>
          <linearGradient id="cupShine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.4" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0.2" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Trophy cup base shape */}
        <path
          d="M16 48L20 52H44L48 48L46 28H18L16 48Z"
          fill="url(#cupGradientBlue)"
          filter="url(#glow)"
        />

        {/* Trophy stem */}
        <rect x="28" y="52" width="8" height="6" fill="url(#cupGradientGold)" />

        {/* Trophy base */}
        <path
          d="M22 58H42L44 62H20L22 58Z"
          fill="url(#cupGradientGold)"
        />

        {/* Left C handle */}
        <path
          d="M18 28C18 28 8 30 8 38C8 46 16 48 16 48"
          stroke="url(#cupGradientGold)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Right C handle (mirrored) */}
        <path
          d="M46 28C46 28 56 30 56 38C56 46 48 48 48 48"
          stroke="url(#cupGradientGold)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Inner cup detail - two Cs */}
        <text
          x="32"
          y="42"
          textAnchor="middle"
          fill="white"
          fontSize="16"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="-2"
        >
          CC
        </text>

        {/* Shine overlay */}
        <path
          d="M20 30L24 46H28L26 30H20Z"
          fill="white"
          fillOpacity="0.2"
        />

        {/* Trophy rim */}
        <ellipse cx="32" cy="28" rx="14" ry="3" fill="url(#cupGradientGold)" />

        {/* Stars */}
        <circle cx="32" cy="10" r="3" fill="url(#cupGradientGold)" />
        <circle cx="22" cy="16" r="2" fill="url(#cupGradientGold)" fillOpacity="0.6" />
        <circle cx="42" cy="16" r="2" fill="url(#cupGradientGold)" fillOpacity="0.6" />
      </svg>
    </div>
  );
}

// Simplified icon version for small uses
export function CloutCupIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-5 h-5', className)}>
      <defs>
        <linearGradient id="iconGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFA500" />
        </linearGradient>
      </defs>
      {/* Cup body */}
      <path
        d="M6 18L7 20H17L18 18L17 10H7L6 18Z"
        fill="currentColor"
      />
      {/* Handles */}
      <path
        d="M7 10C7 10 3 11 3 14C3 17 6 18 6 18"
        stroke="url(#iconGold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M17 10C17 10 21 11 21 14C21 17 18 18 18 18"
        stroke="url(#iconGold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Base */}
      <rect x="10" y="20" width="4" height="2" fill="url(#iconGold)" />
      <path d="M8 22H16L17 24H7L8 22Z" fill="url(#iconGold)" />
      {/* Rim */}
      <ellipse cx="12" cy="10" rx="5" ry="1.5" fill="url(#iconGold)" />
    </svg>
  );
}

// Hero logo with animated glow
export function CloutCupHeroLogo({ className }: { className?: string }) {
  return (
    <div className={cn('relative', className)}>
      {/* Animated glow rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute w-40 h-40 rounded-full bg-gradient-to-r from-[#FFD700]/20 to-[#0052FF]/20 blur-3xl animate-pulse" />
        <div className="absolute w-32 h-32 rounded-full bg-[#FFD700]/10 blur-2xl animate-ping-slow" />
      </div>

      {/* Main logo */}
      <div className="relative">
        <CloutCupLogo size="hero" />
      </div>
    </div>
  );
}

// Wordmark with logo
export function CloutCupWordmark({ className, showSlogan = false }: { className?: string; showSlogan?: boolean }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <CloutCupLogo size="default" />
      <div className="flex flex-col">
        <span className="text-xl font-black tracking-tight text-[#C1C0B6] uppercase" style={{ fontFamily: 'var(--font-display)' }}>
          Clout Cup
        </span>
        {showSlogan && (
          <span className="text-[10px] text-[#FFD700]/70 tracking-widest uppercase">
            Reputation, earned weekly
          </span>
        )}
      </div>
    </div>
  );
}
