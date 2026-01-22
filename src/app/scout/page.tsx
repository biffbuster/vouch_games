'use client';

import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, X, Plus, Minus, Sparkles, Filter, ChevronDown, TrendingUp, Users, Star, Activity, Zap } from 'lucide-react';

// Tier configuration with colors
const TIERS = [
  { id: 'all', name: 'All', color: '#0052FF', minScore: 0, maxScore: 3000 },
  { id: 'untrusted', name: 'Untrusted', color: '#DC2626', minScore: 0, maxScore: 299 },
  { id: 'questionable', name: 'Questionable', color: '#F97316', minScore: 300, maxScore: 599 },
  { id: 'known', name: 'Known', color: '#5A7A7A', minScore: 600, maxScore: 999 },
  { id: 'established', name: 'Established', color: '#3B82F6', minScore: 1000, maxScore: 1399 },
  { id: 'reputable', name: 'Reputable', color: '#2563EB', minScore: 1400, maxScore: 1799 },
  { id: 'exemplary', name: 'Exemplary', color: '#22C55E', minScore: 1800, maxScore: 2199 },
  { id: 'distinguished', name: 'Distinguished', color: '#10B981', minScore: 2200, maxScore: 3000 },
];

// All available card images
const ALL_CARD_IMAGES = [
  '/media/untrusted_card.png',
  '/media/questionable_card.png',
  '/media/known_card.png',
  '/media/reputable_card.jpeg',
  '/media/Distinguished_card.png',
  '/media/carlitosway.png',
  '/media/mmatt_card.png',
  '/media/karbon_card.png',
  '/media/thatbloom_card.png',
  '/media/alucard_card.png',
];

// Shuffle array helper
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Mock player data with varied tiers and randomized cards
const generateMockPlayers = () => {
  const names = [
    'vitalik.eth', 'sassal.eth', 'punk6529', 'cobie', 'hayden.eth', 'jessepollak',
    'cdixon.eth', 'balajis.eth', 'naval', 'garyvee', 'gmoney.eth', 'pranksy',
    'farokh.eth', 'dingaling.eth', 'beaniemaxi', 'loopify.eth', 'artchick.eth',
    'cryptopunk', 'degenape', 'moonbird.eth', 'azuki.eth', 'doodle.eth',
    'nftgod.eth', 'zeneca.eth', 'seedphrase', 'kevinrose.eth', 'pauly0x',
    'beeple', 'xcopy.eth', 'fvckrender', 'coldie.eth', 'slimesunday',
    'thatbloom', 'mmatt.eth', 'karbon.eth', 'alucard.eth', 'carlitosway',
    'gremplin', 'artblocks', 'fidenza.eth', 'ringers.eth', 'chromie.eth',
  ];

  // Create players with random card images
  const players = names.map((name, i) => {
    const score = Math.floor(Math.random() * 2800) + 100;
    const tier = TIERS.find(t => t.id !== 'all' && score >= t.minScore && score <= t.maxScore) || TIERS[1];
    // Assign a random card image from the pool
    const cardImage = ALL_CARD_IMAGES[i % ALL_CARD_IMAGES.length];

    return {
      id: i + 1,
      name,
      score,
      tier: tier.id,
      tierColor: tier.color,
      tierName: tier.name,
      vouches: Math.floor(Math.random() * 200) + 10,
      reviews: Math.floor(Math.random() * 80) + 5,
      cardImage,
      weeklyChange: Math.floor(Math.random() * 60) - 20,
    };
  });

  // Shuffle and then sort to avoid same tiers being adjacent
  const shuffled = shuffleArray(players);

  // Re-sort to spread out same tiers - interleave by tier
  const byTier: Record<string, typeof players> = {};
  shuffled.forEach(p => {
    if (!byTier[p.tier]) byTier[p.tier] = [];
    byTier[p.tier].push(p);
  });

  // Interleave players from different tiers
  const result: typeof players = [];
  const tierKeys = Object.keys(byTier);
  let maxLen = Math.max(...tierKeys.map(k => byTier[k].length));

  for (let i = 0; i < maxLen; i++) {
    for (const tier of shuffleArray(tierKeys)) {
      if (byTier[tier][i]) {
        result.push(byTier[tier][i]);
      }
    }
  }

  return result;
};

const mockPlayers = generateMockPlayers();

export default function ScoutPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [scoreRange, setScoreRange] = useState([0, 3000]);
  const [vouchRange, setVouchRange] = useState([0, 200]);
  const [roster, setRoster] = useState<typeof mockPlayers>([]);
  const [sortBy, setSortBy] = useState<'score' | 'vouches' | 'name'>('score');
  const [showTrending, setShowTrending] = useState(false);
  const [showActive, setShowActive] = useState(false);

  // Filter and sort players
  const filteredPlayers = useMemo(() => {
    return mockPlayers
      .filter(player => {
        const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTier = selectedTier === 'all' || player.tier === selectedTier;
        const matchesScore = player.score >= scoreRange[0] && player.score <= scoreRange[1];
        const matchesVouches = player.vouches >= vouchRange[0] && player.vouches <= vouchRange[1];
        const matchesTrending = !showTrending || player.weeklyChange > 10;
        const matchesActive = !showActive || player.vouches > 50;
        return matchesSearch && matchesTier && matchesScore && matchesVouches && matchesTrending && matchesActive;
      })
      .sort((a, b) => {
        if (sortBy === 'score') return b.score - a.score;
        if (sortBy === 'vouches') return b.vouches - a.vouches;
        return a.name.localeCompare(b.name);
      });
  }, [searchQuery, selectedTier, scoreRange, vouchRange, sortBy, showTrending, showActive]);

  const addToRoster = (player: typeof mockPlayers[0]) => {
    if (roster.length < 5 && !roster.find(p => p.id === player.id)) {
      setRoster([...roster, player]);
    }
  };

  const removeFromRoster = (playerId: number) => {
    setRoster(roster.filter(p => p.id !== playerId));
  };

  const isInRoster = (playerId: number) => roster.some(p => p.id === playerId);

  const clearFilters = () => {
    setSelectedTier('all');
    setScoreRange([0, 3000]);
    setVouchRange([0, 200]);
    setShowTrending(false);
    setShowActive(false);
    setSearchQuery('');
  };

  return (
    <div className="fixed inset-0 left-56 flex" style={{ background: '#0f0f0f' }}>
      {/* Left Sidebar - Filters */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col overflow-y-auto"
        style={{
          background: 'rgba(0,0,0,0.4)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Filter Header */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" style={{ color: '#0052FF' }} />
              <span className="text-sm font-semibold" style={{ color: '#C1C0B6' }}>Filters</span>
            </div>
            <button
              onClick={clearFilters}
              className="text-xs px-2 py-1 rounded transition-colors"
              style={{ color: '#6a6a6a' }}
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Tier Filter */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6a6a6a' }}>
            Reputation Tier
          </p>
          <div className="space-y-1.5">
            {TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier.id)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
                style={{
                  background: selectedTier === tier.id ? `${tier.color}15` : 'transparent',
                  border: `1px solid ${selectedTier === tier.id ? `${tier.color}40` : 'transparent'}`,
                  color: selectedTier === tier.id ? tier.color : '#8a8a8a',
                }}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: tier.color, boxShadow: selectedTier === tier.id ? `0 0 8px ${tier.color}` : 'none' }}
                />
                {tier.name}
                {selectedTier === tier.id && (
                  <span className="ml-auto text-[10px] opacity-60">
                    {filteredPlayers.filter(p => tier.id === 'all' || p.tier === tier.id).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Score Range */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6a6a6a' }}>
            Score Range
          </p>
          <div className="space-y-3">
            <input
              type="range"
              min="0"
              max="3000"
              value={scoreRange[0]}
              onChange={(e) => setScoreRange([parseInt(e.target.value), scoreRange[1]])}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #0052FF ${(scoreRange[0] / 3000) * 100}%, #2a2a2a ${(scoreRange[0] / 3000) * 100}%)` }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#0052FF' }}>
                {scoreRange[0]}
              </span>
              <span className="text-xs" style={{ color: '#4a4a4a' }}>to</span>
              <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#0052FF' }}>
                {scoreRange[1]}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3000"
              value={scoreRange[1]}
              onChange={(e) => setScoreRange([scoreRange[0], parseInt(e.target.value)])}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #0052FF ${(scoreRange[1] / 3000) * 100}%, #2a2a2a ${(scoreRange[1] / 3000) * 100}%)` }}
            />
          </div>
        </div>

        {/* Vouch Range */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6a6a6a' }}>
            Vouches Received
          </p>
          <div className="space-y-3">
            <input
              type="range"
              min="0"
              max="200"
              value={vouchRange[0]}
              onChange={(e) => setVouchRange([parseInt(e.target.value), vouchRange[1]])}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #10B981 ${(vouchRange[0] / 200) * 100}%, #2a2a2a ${(vouchRange[0] / 200) * 100}%)` }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#10B981' }}>
                {vouchRange[0]}
              </span>
              <span className="text-xs" style={{ color: '#4a4a4a' }}>to</span>
              <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#10B981' }}>
                {vouchRange[1]}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={vouchRange[1]}
              onChange={(e) => setVouchRange([vouchRange[0], parseInt(e.target.value)])}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #10B981 ${(vouchRange[1] / 200) * 100}%, #2a2a2a ${(vouchRange[1] / 200) * 100}%)` }}
            />
          </div>
        </div>

        {/* Quick Filters */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6a6a6a' }}>
            Quick Filters
          </p>
          <div className="space-y-2">
            <button
              onClick={() => setShowTrending(!showTrending)}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                background: showTrending ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${showTrending ? 'rgba(249, 115, 22, 0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: showTrending ? '#F97316' : '#8a8a8a',
              }}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Trending This Week
              {showTrending && <Zap className="w-3 h-3 ml-auto" />}
            </button>
            <button
              onClick={() => setShowActive(!showActive)}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                background: showActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${showActive ? 'rgba(34, 197, 94, 0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: showActive ? '#22C55E' : '#8a8a8a',
              }}
            >
              <Activity className="w-3.5 h-3.5" />
              Highly Active
              {showActive && <Zap className="w-3 h-3 ml-auto" />}
            </button>
          </div>
        </div>

        {/* Sort */}
        <div className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6a6a6a' }}>
            Sort By
          </p>
          <div className="space-y-1.5">
            {[
              { id: 'score', label: 'Highest Score', icon: Star },
              { id: 'vouches', label: 'Most Vouches', icon: Users },
              { id: 'name', label: 'Name A-Z', icon: Filter },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => setSortBy(option.id as 'score' | 'vouches' | 'name')}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
                style={{
                  background: sortBy === option.id ? 'rgba(0, 82, 255, 0.15)' : 'transparent',
                  border: `1px solid ${sortBy === option.id ? 'rgba(0, 82, 255, 0.4)' : 'transparent'}`,
                  color: sortBy === option.id ? '#0052FF' : '#8a8a8a',
                }}
              >
                <option.icon className="w-3.5 h-3.5" />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex-shrink-0 px-6 py-4" style={{ background: 'rgba(15,15,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#4a4a4a' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search players by name or ENS..."
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm transition-all duration-300 focus:outline-none"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#C1C0B6',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" style={{ color: '#6a6a6a' }} />
                </button>
              )}
            </div>

            {/* Results Count */}
            <div className="flex items-center gap-3">
              <span className="text-xs px-3 py-2 rounded-lg whitespace-nowrap" style={{ background: 'rgba(0, 82, 255, 0.1)', color: '#0052FF', border: '1px solid rgba(0, 82, 255, 0.2)' }}>
                {filteredPlayers.length} cards
              </span>
            </div>
          </div>
        </header>

        {/* Card Grid */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredPlayers.map((player, index) => (
              <div
                key={player.id}
                className="group relative"
                style={{
                  animation: `fadeInUp 0.4s ease-out ${index * 0.03}s both`,
                }}
              >
                {/* Card Container */}
                <div
                  className="relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 group-hover:scale-[1.03] group-hover:-translate-y-1"
                  style={{
                    background: '#141414',
                    border: `1px solid ${player.tierColor}25`,
                  }}
                  onClick={() => !isInRoster(player.id) && addToRoster(player)}
                >
                  {/* Glow Effect on Hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
                    style={{
                      boxShadow: `0 0 30px ${player.tierColor}30`,
                    }}
                  />

                  {/* Card Image */}
                  <div className="relative aspect-[3/4]">
                    <img
                      src={player.cardImage}
                      alt={player.name}
                      className="w-full h-full object-cover"
                    />

                    {/* Score Badge */}
                    <div
                      className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-black"
                      style={{
                        background: 'rgba(0,0,0,0.85)',
                        border: `1px solid ${player.tierColor}`,
                        color: player.tierColor,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {player.score}
                    </div>

                    {/* Tier Badge */}
                    <div
                      className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide"
                      style={{
                        background: `${player.tierColor}30`,
                        color: player.tierColor,
                      }}
                    >
                      {player.tierName}
                    </div>

                    {/* In Roster Indicator */}
                    {isInRoster(player.id) && (
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ background: 'rgba(0,0,0,0.8)' }}
                      >
                        <span className="text-[10px] font-bold px-3 py-1.5 rounded-full" style={{ background: '#0052FF', color: '#fff' }}>
                          IN ROSTER
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Info */}
                  <div className="p-2.5" style={{ background: '#0f0f0f' }}>
                    <p className="font-medium text-xs truncate mb-1" style={{ color: '#C1C0B6' }}>
                      {player.name}
                    </p>
                    <div className="flex items-center justify-between text-[10px]" style={{ color: '#6a6a6a' }}>
                      <span>{player.vouches} vouches</span>
                      <span
                        className="font-medium"
                        style={{ color: player.weeklyChange >= 0 ? '#22C55E' : '#DC2626' }}
                      >
                        {player.weeklyChange >= 0 ? '+' : ''}{player.weeklyChange}
                      </span>
                    </div>
                  </div>

                  {/* Add Button */}
                  {!isInRoster(player.id) && (
                    <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToRoster(player);
                        }}
                        disabled={roster.length >= 5}
                        className="w-full py-2 rounded-lg text-[10px] font-bold transition-all duration-200 flex items-center justify-center gap-1"
                        style={{
                          background: roster.length >= 5 ? '#2a2a2a' : '#0052FF',
                          color: roster.length >= 5 ? '#6a6a6a' : '#fff',
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        {roster.length >= 5 ? 'Full' : 'Draft'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredPlayers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <Sparkles className="w-10 h-10 mb-4" style={{ color: '#2a2a2a' }} />
              <p className="text-base font-medium" style={{ color: '#4a4a4a' }}>No cards found</p>
              <p className="text-sm mt-1" style={{ color: '#3a3a3a' }}>Try adjusting your filters</p>
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 rounded-lg text-xs font-medium"
                style={{ background: 'rgba(0, 82, 255, 0.1)', color: '#0052FF', border: '1px solid rgba(0, 82, 255, 0.2)' }}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar - Roster */}
      <aside
        className="w-72 flex-shrink-0 flex flex-col"
        style={{
          background: 'rgba(0,0,0,0.4)',
          borderLeft: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Sidebar Header */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" style={{ color: '#0052FF' }} />
              <span className="text-sm font-semibold" style={{ color: '#C1C0B6' }}>Your Roster</span>
            </div>
            <span
              className="text-xs font-bold px-2 py-1 rounded"
              style={{
                background: roster.length === 5 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)',
                color: roster.length === 5 ? '#10B981' : '#6a6a6a',
              }}
            >
              {roster.length}/5
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(roster.length / 5) * 100}%`,
                background: roster.length === 5
                  ? '#10B981'
                  : '#0052FF',
              }}
            />
          </div>
        </div>

        {/* Roster Cards */}
        <div className="flex-1 p-3 space-y-2 overflow-y-auto">
          {roster.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div
                className="w-14 h-14 rounded-xl mb-3 flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(255,255,255,0.1)' }}
              >
                <Plus className="w-5 h-5" style={{ color: '#3a3a3a' }} />
              </div>
              <p className="text-xs font-medium" style={{ color: '#4a4a4a' }}>No cards drafted</p>
              <p className="text-[10px] mt-1" style={{ color: '#3a3a3a' }}>
                Click cards to add them
              </p>
            </div>
          ) : (
            roster.map((player, index) => (
              <div
                key={player.id}
                className="group relative flex items-center gap-2.5 p-2 rounded-lg transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: `1px solid ${player.tierColor}30`,
                }}
              >
                {/* Slot Number */}
                <div
                  className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                  style={{ background: player.tierColor, color: '#0a0a0a' }}
                >
                  {index + 1}
                </div>

                {/* Mini Card Preview */}
                <div
                  className="w-9 h-12 rounded overflow-hidden flex-shrink-0"
                  style={{ border: `1px solid ${player.tierColor}30` }}
                >
                  <img
                    src={player.cardImage}
                    alt={player.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: '#C1C0B6' }}>
                    {player.name}
                  </p>
                  <p className="text-[10px]" style={{ color: player.tierColor }}>
                    {player.score} pts
                  </p>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromRoster(player.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all duration-200"
                  style={{ background: 'rgba(220, 38, 38, 0.2)' }}
                >
                  <X className="w-3 h-3" style={{ color: '#DC2626' }} />
                </button>
              </div>
            ))
          )}

          {/* Empty Slots */}
          {roster.length < 5 && roster.length > 0 && (
            <>
              {Array.from({ length: 5 - roster.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex items-center gap-2.5 p-2 rounded-lg"
                  style={{
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px dashed rgba(255,255,255,0.08)',
                  }}
                >
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-medium flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.05)', color: '#3a3a3a' }}
                  >
                    {roster.length + i + 1}
                  </div>
                  <div
                    className="w-9 h-12 rounded flex-shrink-0 flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}
                  >
                    <Plus className="w-2.5 h-2.5" style={{ color: '#2a2a2a' }} />
                  </div>
                  <p className="text-[10px]" style={{ color: '#3a3a3a' }}>Empty</p>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Roster Stats */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {roster.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="text-center p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p
                  className="text-lg font-black"
                  style={{ color: '#0052FF', fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {roster.reduce((sum, p) => sum + p.score, 0)}
                </p>
                <p className="text-[9px] uppercase tracking-wider" style={{ color: '#6a6a6a' }}>
                  Total Score
                </p>
              </div>
              <div className="text-center p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p
                  className="text-lg font-black"
                  style={{ color: '#10B981', fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {roster.reduce((sum, p) => sum + p.vouches, 0)}
                </p>
                <p className="text-[9px] uppercase tracking-wider" style={{ color: '#6a6a6a' }}>
                  Vouches
                </p>
              </div>
            </div>
          )}
          <button
            disabled={roster.length < 5}
            className="w-full py-2.5 rounded-lg text-xs font-bold transition-all duration-300"
            style={{
              background: roster.length === 5 ? '#0052FF' : '#1a1a1a',
              color: roster.length === 5 ? '#fff' : '#4a4a4a',
              boxShadow: roster.length === 5 ? '0 0 20px rgba(0, 82, 255, 0.3)' : 'none',
            }}
          >
            {roster.length === 5 ? 'Lock Roster' : roster.length === 0 ? 'Draft 5 Cards' : `Draft ${5 - roster.length} More`}
          </button>
        </div>
      </aside>

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #0052FF;
          cursor: pointer;
          border: 2px solid #0f0f0f;
        }

        input[type="range"]::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #0052FF;
          cursor: pointer;
          border: 2px solid #0f0f0f;
        }
      `}</style>
    </div>
  );
}
