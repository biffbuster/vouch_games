'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  Users,
  Gamepad2,
  BarChart2,
  Settings,
  LogOut,
  Trophy,
  ScrollText,
  BookOpen,
} from 'lucide-react';
const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Scout', href: '/scout', icon: Search },
  { label: 'My Roster', href: '/roster', icon: Users },
  { label: 'Play', href: '/play', icon: Gamepad2, badge: 'LIVE' },
  { label: 'Leaderboard', href: '/leaderboard', icon: BarChart2 },
  { label: 'Rules', href: '/rules', icon: BookOpen },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-56 flex-col bg-[#0a0a0a] border-r border-white/[0.06]">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0052FF]/[0.02] to-transparent pointer-events-none" />

      {/* Logo */}
      <div className="relative px-5 py-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-[#0052FF] flex items-center justify-center font-black text-white text-xs">
            CC
          </div>
          <span className="text-lg font-bold tracking-tight text-[#C1C0B6]">
            Clout Cup
          </span>
        </Link>
      </div>

      {/* User Profile */}
      <div className="relative px-5 pb-6">
        <div className="rounded-xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/[0.08] p-4">
          <div className="flex flex-col items-center text-center">
            {/* Avatar with glow */}
            <div className="relative mb-3">
              <div className="absolute inset-0 rounded-full bg-[#0052FF]/30 blur-lg opacity-50" />
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#0052FF]/20 to-[#1F21B6]/20 border-2 border-[#0052FF]/30 overflow-hidden">
                <img
                  src="/media/unemployable.jpg"
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <span className="text-sm font-semibold text-[#C1C0B6]">scout_01</span>
            <span className="text-[10px] text-[#C1C0B6]/40 uppercase tracking-wider mt-0.5">Tier 3</span>

            {/* Balance */}
            <div className="mt-3 pt-3 border-t border-white/[0.08] w-full">
              <span className="text-[10px] uppercase tracking-wider text-[#C1C0B6]/40">
                Balance
              </span>
              <p className="text-lg font-bold text-[#C1C0B6] mt-0.5">
                <span className="text-[#0052FF]">$</span>142.50
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative flex-1 px-3 py-2 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'text-white bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/20'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                  }
                `}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-primary rounded-r" />
                )}

                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : ''}`} />
                <span>{item.label}</span>

                {item.badge && (
                  <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary text-primary-foreground animate-pulse">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Season Section */}
        <div className="mt-6 mb-3 px-3">
          <span className="text-[10px] uppercase tracking-widest text-white/30 font-medium">
            Season 7
          </span>
        </div>

        <div className="space-y-1">
          <Link
            href="/rewards"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/50 hover:text-white hover:bg-white/[0.05] transition-all duration-200"
          >
            <Trophy className="w-4 h-4" />
            <span>Rewards</span>
          </Link>
          <Link
            href="/history"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/50 hover:text-white hover:bg-white/[0.05] transition-all duration-200"
          >
            <ScrollText className="w-4 h-4" />
            <span>History</span>
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="relative px-3 py-4 border-t border-white/[0.06]">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/50 hover:text-white hover:bg-white/[0.05] transition-all duration-200"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </Link>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200">
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
