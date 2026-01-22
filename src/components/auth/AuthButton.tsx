'use client';

import { usePrivy } from '@privy-io/react-auth';
import { LogIn, LogOut, User, Loader2 } from 'lucide-react';

const COLORS = {
  primary: '#0052FF',
  success: '#127F31',
  text: '#C1C0B6',
  textSecondary: '#8a8a8a',
};

interface AuthButtonProps {
  variant?: 'default' | 'large' | 'nav';
}

export function AuthButton({ variant = 'default' }: AuthButtonProps) {
  const { ready, authenticated, login, logout, user } = usePrivy();

  if (!ready) {
    return (
      <button
        disabled
        className="flex items-center gap-2 px-4 py-2 rounded-xl opacity-50"
        style={{
          backgroundColor: 'rgba(255,255,255,0.1)',
          color: COLORS.textSecondary,
        }}
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </button>
    );
  }

  if (authenticated && user) {
    const displayName = user.wallet?.address
      ? `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}`
      : 'Connected';

    if (variant === 'nav') {
      return (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
            <User className="w-4 h-4" style={{ color: COLORS.primary }} />
            <span className="text-sm font-medium" style={{ color: COLORS.text }}>{displayName}</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: COLORS.textSecondary,
            }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-3 px-5 py-3 rounded-xl"
          style={{
            backgroundColor: `${COLORS.success}15`,
            border: `1px solid ${COLORS.success}30`,
          }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${COLORS.primary}20` }}
          >
            <User className="w-4 h-4" style={{ color: COLORS.primary }} />
          </div>
          <div>
            <p className="text-xs" style={{ color: COLORS.textSecondary }}>Connected</p>
            <p className="text-sm font-semibold" style={{ color: COLORS.text }}>{displayName}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105"
          style={{
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: COLORS.textSecondary,
          }}
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    );
  }

  // Not authenticated
  if (variant === 'large') {
    return (
      <button
        onClick={login}
        className="group flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-semibold transition-all duration-300 hover:scale-105"
        style={{
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, #0040CC 100%)`,
          boxShadow: `0 8px 30px ${COLORS.primary}40`,
        }}
      >
        <img
          src="/media/vouch_logo.png"
          alt="Ethos"
          className="w-6 h-6 object-contain"
        />
        <span>Login with Ethos</span>
        <LogIn className="w-5 h-5 transition-transform group-hover:translate-x-1" />
      </button>
    );
  }

  if (variant === 'nav') {
    return (
      <button
        onClick={login}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:scale-105"
        style={{
          backgroundColor: COLORS.primary,
          boxShadow: `0 4px 20px ${COLORS.primary}30`,
        }}
      >
        <LogIn className="w-4 h-4" />
        <span>Login</span>
      </button>
    );
  }

  return (
    <button
      onClick={login}
      className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold transition-all duration-300 hover:scale-105"
      style={{
        backgroundColor: COLORS.primary,
        boxShadow: `0 4px 20px ${COLORS.primary}30`,
      }}
    >
      <LogIn className="w-4 h-4" />
      <span>Login with Ethos</span>
    </button>
  );
}
