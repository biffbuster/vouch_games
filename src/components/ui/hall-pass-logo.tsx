'use client';

import { cn } from '@/lib/utils';

// Hall Pass Logo - A stylized ticket/pass design
export function HallPassLogo({ className, size = 'default' }: { className?: string; size?: 'sm' | 'default' | 'lg' | 'xl' }) {
  const sizes = {
    sm: 'w-6 h-6',
    default: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  return (
    <div className={cn('relative', sizes[size], className)}>
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Gradient definitions */}
        <defs>
          <linearGradient id="passGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0052FF" />
            <stop offset="100%" stopColor="#1F21B6" />
          </linearGradient>
          <linearGradient id="shineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="50%" stopColor="white" stopOpacity="0.3" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Main pass shape - ticket style with notches */}
        <path
          d="M6 12C6 9.79086 7.79086 8 10 8H38C40.2091 8 42 9.79086 42 12V18C40.3431 18 39 19.3431 39 21C39 22.6569 40.3431 24 42 24V36C42 38.2091 40.2091 40 38 40H10C7.79086 40 6 38.2091 6 36V24C7.65685 24 9 22.6569 9 21C9 19.3431 7.65685 18 6 18V12Z"
          fill="url(#passGradient)"
        />

        {/* Shine effect */}
        <path
          d="M6 12C6 9.79086 7.79086 8 10 8H38C40.2091 8 42 9.79086 42 12V18C40.3431 18 39 19.3431 39 21C39 22.6569 40.3431 24 42 24V36C42 38.2091 40.2091 40 38 40H10C7.79086 40 6 38.2091 6 36V24C7.65685 24 9 22.6569 9 21C9 19.3431 7.65685 18 6 18V12Z"
          fill="url(#shineGradient)"
        />

        {/* HP letters stylized */}
        <text
          x="24"
          y="28"
          textAnchor="middle"
          className="font-bold"
          fill="white"
          fontSize="14"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          HP
        </text>

        {/* Decorative lines */}
        <line x1="12" y1="34" x2="20" y2="34" stroke="white" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="28" y1="34" x2="36" y2="34" stroke="white" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />

        {/* Star accent */}
        <circle cx="24" cy="13" r="2" fill="white" fillOpacity="0.6" />
      </svg>
    </div>
  );
}

// Hall Pass Icon - Simplified version for smaller uses
export function HallPassIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('w-5 h-5', className)}>
      <defs>
        <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0052FF" />
          <stop offset="100%" stopColor="#1F21B6" />
        </linearGradient>
      </defs>
      <path
        d="M3 6C3 4.89543 3.89543 4 5 4H19C20.1046 4 21 4.89543 21 6V9C19.8954 9 19 9.89543 19 11C19 12.1046 19.8954 13 21 13V18C21 19.1046 20.1046 20 19 20H5C3.89543 20 3 19.1046 3 18V13C4.10457 13 5 12.1046 5 11C5 9.89543 4.10457 9 3 9V6Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Full wordmark logo
export function HallPassWordmark({ className, showSlogan = false }: { className?: string; showSlogan?: boolean }) {
  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex items-center gap-3">
        <HallPassLogo size="lg" />
        <div className="flex flex-col">
          <span className="text-2xl font-bold tracking-tight text-[#C1C0B6]">
            HALL PASS
          </span>
          {showSlogan && (
            <span className="text-xs text-[#C1C0B6]/50 tracking-wide">
              Reputation, earned weekly
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Hero logo - Large version for landing page
export function HallPassHeroLogo({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Main logo with glow effect */}
      <div className="relative mb-6">
        <div className="absolute inset-0 w-32 h-32 bg-[#0052FF]/30 rounded-full blur-3xl" />
        <div className="relative">
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-32 h-32">
            <defs>
              <linearGradient id="heroPassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0052FF" />
                <stop offset="50%" stopColor="#3B7FFF" />
                <stop offset="100%" stopColor="#1F21B6" />
              </linearGradient>
              <linearGradient id="heroShineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0.2" />
                <stop offset="50%" stopColor="white" stopOpacity="0" />
                <stop offset="100%" stopColor="white" stopOpacity="0.1" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Main pass shape */}
            <path
              d="M15 30C15 24.4772 19.4772 20 25 20H95C100.523 20 105 24.4772 105 30V45C100.582 45 97 48.582 97 53C97 57.418 100.582 61 105 61V90C105 95.5228 100.523 100 95 100H25C19.4772 100 15 95.5228 15 90V61C19.418 61 23 57.418 23 53C23 48.582 19.418 45 15 45V30Z"
              fill="url(#heroPassGradient)"
              filter="url(#glow)"
            />

            {/* Shine overlay */}
            <path
              d="M15 30C15 24.4772 19.4772 20 25 20H95C100.523 20 105 24.4772 105 30V45C100.582 45 97 48.582 97 53C97 57.418 100.582 61 105 61V90C105 95.5228 100.523 100 95 100H25C19.4772 100 15 95.5228 15 90V61C19.418 61 23 57.418 23 53C23 48.582 19.418 45 15 45V30Z"
              fill="url(#heroShineGradient)"
            />

            {/* HP text */}
            <text
              x="60"
              y="68"
              textAnchor="middle"
              fill="white"
              fontSize="32"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              HP
            </text>

            {/* Decorative elements */}
            <line x1="30" y1="85" x2="50" y2="85" stroke="white" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
            <line x1="70" y1="85" x2="90" y2="85" stroke="white" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />

            {/* Star accents */}
            <circle cx="60" cy="32" r="4" fill="white" fillOpacity="0.7" />
            <circle cx="35" cy="40" r="2" fill="white" fillOpacity="0.4" />
            <circle cx="85" cy="40" r="2" fill="white" fillOpacity="0.4" />
          </svg>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-[#C1C0B6] mb-3">
        <span className="text-gradient">HALL PASS</span>
      </h1>

      {/* Slogan */}
      <p className="text-lg md:text-xl text-[#0052FF] font-medium tracking-wide">
        Reputation, earned weekly
      </p>
    </div>
  );
}
