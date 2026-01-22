'use client';

import { useState } from 'react';
import { Search, Bell, Wallet, ChevronDown, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function Header() {
  const [isConnected] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl px-6">
      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search players, addresses..."
          className="w-full bg-secondary/50 border-border pl-10 pr-4 h-10 rounded-lg placeholder:text-muted-foreground/60 focus:ring-1 focus:ring-neon-purple/50 focus:border-neon-purple/50"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Season Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neon-purple/10 border border-neon-purple/30">
          <Zap className="w-3.5 h-3.5 text-neon-purple" />
          <span className="text-xs font-semibold text-neon-purple">Season 7</span>
          <Badge className="bg-neon-green text-black text-[10px] px-1.5 py-0 h-4 animate-pulse">
            LIVE
          </Badge>
        </div>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-lg hover:bg-secondary"
        >
          <Bell className="h-4 w-4 text-muted-foreground" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-orange opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-neon-orange text-[10px] items-center justify-center text-black font-bold">
              3
            </span>
          </span>
        </Button>

        {/* Connect Wallet Button */}
        {isConnected ? (
          <Button
            variant="ghost"
            className="flex items-center gap-2 h-9 px-3 rounded-lg border border-neon-green/30 bg-neon-green/10 hover:bg-neon-green/20 text-neon-green"
          >
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="text-sm font-medium">0x1234...5678</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            className={cn(
              'relative h-9 px-4 rounded-lg font-semibold text-sm',
              'bg-gradient-to-r from-neon-purple to-neon-purple/80',
              'hover:from-neon-purple/90 hover:to-neon-purple/70',
              'text-white shadow-lg shadow-neon-purple/25',
              'transition-all duration-200 hover:shadow-neon-purple/40'
            )}
          >
            <Wallet className="w-4 h-4 mr-2" />
            Connect Wallet
          </Button>
        )}
      </div>
    </header>
  );
}
