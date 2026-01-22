'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ScoreEvent {
  id: number;
  type: 'positive' | 'negative' | 'neutral' | 'vouch';
  label: string;
  points: number;
}

const scoreEvents: ScoreEvent[] = [
  { id: 1, type: 'positive', label: 'Positive Review', points: 3 },
  { id: 2, type: 'vouch', label: 'Vouch Received', points: 5 },
  { id: 3, type: 'negative', label: 'Negative Review', points: -10 },
  { id: 4, type: 'positive', label: 'Positive Review', points: 3 },
  { id: 5, type: 'neutral', label: 'Neutral Review', points: 0 },
  { id: 6, type: 'vouch', label: 'Vouch Received', points: 5 },
];

const typeStyles = {
  positive: {
    bg: 'bg-[#127F31]/20',
    border: 'border-[#127F31]/40',
    text: 'text-[#127F31]',
    icon: '✓',
    glow: 'shadow-[0_0_20px_rgba(18,127,49,0.3)]',
  },
  negative: {
    bg: 'bg-[#B72B38]/20',
    border: 'border-[#B72B38]/40',
    text: 'text-[#B72B38]',
    icon: '✗',
    glow: 'shadow-[0_0_20px_rgba(183,43,56,0.3)]',
  },
  neutral: {
    bg: 'bg-[#40443F]/20',
    border: 'border-[#40443F]/40',
    text: 'text-[#6b6b6b]',
    icon: '―',
    glow: 'shadow-[0_0_20px_rgba(64,68,63,0.3)]',
  },
  vouch: {
    bg: 'bg-[#1F21B6]/20',
    border: 'border-[#1F21B6]/40',
    text: 'text-[#1F21B6]',
    icon: '⬢',
    glow: 'shadow-[0_0_20px_rgba(31,33,182,0.3)]',
  },
};

export function ScoringDemo({ className }: { className?: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalScore, setTotalScore] = useState(127);
  const [showPoints, setShowPoints] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % scoreEvents.length);
      setShowPoints(true);

      setTimeout(() => {
        const event = scoreEvents[(currentIndex + 1) % scoreEvents.length];
        setTotalScore((prev) => prev + event.points);
        setShowPoints(false);
      }, 800);
    }, 2500);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const currentEvent = scoreEvents[currentIndex];
  const style = typeStyles[currentEvent.type];

  return (
    <div className={cn('relative', className)}>
      {/* Score Display */}
      <div className="relative flex flex-col items-center">
        {/* Current total */}
        <div className="relative mb-6">
          <div className={cn(
            'w-28 h-28 rounded-full flex items-center justify-center',
            'bg-gradient-to-br from-[#0052FF]/20 to-[#0052FF]/5',
            'border-2 border-[#0052FF]/30',
            'transition-all duration-300',
            showPoints && style.glow
          )}>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{totalScore}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/50">CP Score</p>
            </div>
          </div>

          {/* Floating points indicator */}
          {showPoints && (
            <div className={cn(
              'absolute -top-2 left-1/2 -translate-x-1/2',
              'text-lg font-bold',
              currentEvent.points >= 0 ? 'animate-score-up' : 'animate-score-down',
              style.text
            )}>
              {currentEvent.points > 0 ? '+' : ''}{currentEvent.points}
            </div>
          )}
        </div>

        {/* Event cards */}
        <div className="flex gap-2">
          {scoreEvents.slice(0, 4).map((event, i) => {
            const eventStyle = typeStyles[event.type];
            const isActive = i === currentIndex % 4;

            return (
              <div
                key={event.id}
                className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center',
                  'border transition-all duration-500',
                  eventStyle.bg,
                  eventStyle.border,
                  isActive && eventStyle.glow,
                  isActive ? 'scale-110' : 'scale-100 opacity-50'
                )}
              >
                <span className={cn('text-xl', eventStyle.text)}>
                  {eventStyle.icon}
                </span>
              </div>
            );
          })}
        </div>

        {/* Current event label */}
        <div className={cn(
          'mt-4 px-4 py-2 rounded-lg',
          'text-sm font-medium',
          style.bg,
          style.border,
          'border',
          style.text
        )}>
          {currentEvent.label}
          <span className="ml-2 opacity-70">
            {currentEvent.points > 0 ? '+' : ''}{currentEvent.points} CP
          </span>
        </div>
      </div>
    </div>
  );
}

// Simple score badges
export function ScoreBadge({ type, children }: { type: 'positive' | 'negative' | 'neutral' | 'vouch'; children: React.ReactNode }) {
  const style = typeStyles[type];

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium',
      style.bg,
      style.border,
      'border',
      style.text
    )}>
      <span>{style.icon}</span>
      {children}
    </span>
  );
}
