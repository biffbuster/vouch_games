# RepDraft - Technical Implementation Guide

## Project Overview

RepDraft is a gamified reputation scouting platform that transforms Ethos Network onchain reputation data into a competitive weekly fantasy-sports-style experience. Players assemble 5-member rosters of real Ethos users and compete based on their chosen participants' reputation activity.

---

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React Context + Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Charts/Visualizations**: Recharts
- **Wallet Connection**: RainbowKit + wagmi + viem
- **Date/Time**: date-fns

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Next.js API Routes
- **Database**: PostgreSQL 15+
- **ORM**: Prisma
- **Caching**: Redis (for real-time scores)
- **Cron Jobs**: node-cron or Vercel Cron
- **API Validation**: Zod

### External Services
- **Blockchain Data**: Ethos Network API (public endpoints)
- **AI Review Detection**: OpenAI API (GPT-4 for content analysis)
- **Hosting**: Vercel (recommended) or similar

---

## System Architecture

### Database Schema (Prisma)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  walletAddress String   @unique
  username      String?
  totalXP       Int      @default(0)
  tier          Int      @default(1)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  rosters       Roster[]
  seasonStats   SeasonStat[]
  
  @@index([totalXP])
  @@index([walletAddress])
}

model Season {
  id              String   @id @default(cuid())
  seasonNumber    Int      @unique
  startDate       DateTime
  endDate         DateTime
  lockDate        DateTime
  status          SeasonStatus @default(UPCOMING)
  resultsFinalized Boolean @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  rosters         Roster[]
  seasonStats     SeasonStat[]
  
  @@index([seasonNumber])
  @@index([status])
}

enum SeasonStatus {
  UPCOMING
  ACTIVE
  COMPLETED
}

model Roster {
  id              String   @id @default(cuid())
  userId          String
  seasonId        String
  submittedAt     DateTime @default(now())
  locked          Boolean  @default(false)
  
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  season          Season   @relation(fields: [seasonId], references: [id], onDelete: Cascade)
  members         RosterMember[]
  
  @@unique([userId, seasonId])
  @@index([seasonId])
  @@index([userId])
}

model RosterMember {
  id              String   @id @default(cuid())
  rosterId        String
  ethosAddress    String
  position        Int      // 1-5
  
  roster          Roster   @relation(fields: [rosterId], references: [id], onDelete: Cascade)
  scoreEntries    ScoreEntry[]
  
  @@unique([rosterId, position])
  @@index([rosterId])
  @@index([ethosAddress])
}

model ScoreEntry {
  id              String   @id @default(cuid())
  rosterMemberId  String
  activityType    ActivityType
  cpEarned        Int
  timestamp       DateTime @default(now())
  metadata        Json?    // Store additional data about the activity
  
  rosterMember    RosterMember @relation(fields: [rosterMemberId], references: [id], onDelete: Cascade)
  
  @@index([rosterMemberId])
  @@index([timestamp])
}

enum ActivityType {
  REP_SCORE_INCREASE
  VOUCH_RECEIVED
  REVIEW_AUTHORED
  SLASH_RECEIVED
  SYBIL_FLAG
}

model SeasonStat {
  id              String   @id @default(cuid())
  userId          String
  seasonId        String
  totalCP         Int      @default(0)
  rank            Int?
  xpEarned        Int      @default(0)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  season          Season   @relation(fields: [seasonId], references: [id], onDelete: Cascade)
  
  @@unique([userId, seasonId])
  @@index([seasonId, totalCP])
  @@index([userId])
}

model EthosUser {
  id              String   @id @default(cuid())
  ethosAddress    String   @unique
  profileData     Json     // Store fetched Ethos profile data
  lastSynced      DateTime @default(now())
  
  @@index([ethosAddress])
}

model ActivitySnapshot {
  id              String   @id @default(cuid())
  ethosAddress    String
  seasonId        String
  repScore        Int
  vouchCount      Int
  reviewCount     Int
  snapshotType    SnapshotType
  timestamp       DateTime @default(now())
  
  @@index([ethosAddress, seasonId])
  @@index([timestamp])
}

enum SnapshotType {
  SEASON_START
  SEASON_END
  DAILY
}
```

---

## API Endpoints

### Frontend-Facing Routes

```typescript
// /api/seasons/current
GET - Returns current active season details

// /api/seasons/[seasonId]
GET - Returns specific season details

// /api/roster/[userId]
GET - Returns user's roster for current/specific season
POST - Submit/update roster (only if season not locked)

// /api/leaderboard/season/[seasonId]
GET - Returns season leaderboard with pagination

// /api/leaderboard/all-time
GET - Returns all-time CP leaderboard

// /api/leaderboard/xp
GET - Returns XP leaderboard

// /api/user/[walletAddress]
GET - Returns user profile, stats, and tier

// /api/ethos/users
GET - Returns searchable list of Ethos users

// /api/ethos/user/[address]
GET - Returns detailed Ethos user data

// /api/scores/live/[userId]/[seasonId]
GET - Returns real-time score updates (cached in Redis)
```

### Background Jobs

```typescript
// Cron jobs (scheduled via Vercel Cron or node-cron)

// Every Monday 00:00 UTC
- Lock all rosters for current season
- Create new season
- Take SEASON_START snapshots

// Every Monday 00:15 UTC (following week)
- Take SEASON_END snapshots
- Calculate final scores
- Assign ranks
- Award XP
- Mark season as completed

// Every hour during active season
- Fetch Ethos API data for all rostered addresses
- Calculate CP deltas
- Update ScoreEntry records
- Update Redis cache

// Every 6 hours
- Sync Ethos user directory
- Run AI review quality checks
- Run Sybil detection analysis
```

---

## Core Business Logic

### Scoring Engine

```typescript
// lib/scoring/calculator.ts

interface ActivityDelta {
  type: ActivityType;
  count: number;
  metadata?: any;
}

interface EthosSnapshot {
  address: string;
  score: number; // From Ethos credibility score
  vouchesGiven: number;
  vouchesReceived: number;
  reviewsAuthored: number;
  reviewsReceived: number;
  timestamp: Date;
}

class ScoringEngine {
  private readonly CP_VALUES = {
    REP_SCORE_INCREASE: 2, // per point
    VOUCH_RECEIVED: 5,
    REVIEW_AUTHORED: 3,
    SLASH_RECEIVED: -10,
    SYBIL_FLAG: -20,
  };

  async calculateSeasonScore(
    rosterId: string,
    seasonId: string
  ): Promise<number> {
    // 1. Fetch all roster members
    const roster = await prisma.roster.findUnique({
      where: { id: rosterId },
      include: { members: true },
    });
    
    // 2. For each member, get season start and current snapshot
    const season = await prisma.season.findUnique({ where: { id: seasonId } });
    
    let totalCP = 0;
    
    for (const member of roster.members) {
      const startSnapshot = await this.getSnapshot(member.ethosAddress, season.startDate);
      const currentSnapshot = await this.getCurrentSnapshot(member.ethosAddress);
      
      // 3. Calculate deltas
      const deltas = this.calculateDeltas(startSnapshot, currentSnapshot);
      
      // 4. Apply CP values
      const memberCP = this.calculateCPFromDeltas(deltas);
      
      // 5. Apply authenticity filters
      const filteredCP = await this.applyAuthenticityFilters(
        memberCP,
        member.ethosAddress,
        deltas
      );
      
      totalCP += filteredCP;
    }
    
    return totalCP;
  }

  private async getSnapshot(address: string, date: Date): Promise<EthosSnapshot> {
    // Try to get cached snapshot from DB
    const cached = await prisma.activitySnapshot.findFirst({
      where: {
        ethosAddress: address,
        timestamp: { gte: date, lte: new Date(date.getTime() + 3600000) } // Within 1 hour
      }
    });
    
    if (cached) {
      return {
        address,
        score: cached.repScore,
        vouchesGiven: 0, // Need to calculate from metadata
        vouchesReceived: cached.vouchCount,
        reviewsAuthored: cached.reviewCount,
        reviewsReceived: 0,
        timestamp: cached.timestamp,
      };
    }
    
    // Fetch from Ethos API
    const [score, vouchesGiven, vouchesReceived, reviews] = await Promise.all([
      ethosClient.getScore(address),
      ethosClient.getVouchesGiven(address),
      ethosClient.getVouchesReceived(address),
      ethosClient.getReviewsAuthored(address),
    ]);
    
    return {
      address,
      score: score.score,
      vouchesGiven: vouchesGiven.length,
      vouchesReceived: vouchesReceived.length,
      reviewsAuthored: reviews.length,
      reviewsReceived: 0,
      timestamp: date,
    };
  }
  
  private async getCurrentSnapshot(address: string): Promise<EthosSnapshot> {
    return this.getSnapshot(address, new Date());
  }

  private calculateDeltas(
    start: EthosSnapshot,
    current: EthosSnapshot
  ): ActivityDelta[] {
    const deltas: ActivityDelta[] = [];
    
    // Reputation score change
    const scoreDelta = current.score - start.score;
    if (scoreDelta > 0) {
      deltas.push({
        type: 'REP_SCORE_INCREASE',
        count: scoreDelta,
      });
    }
    
    // Vouches received
    const vouchDelta = current.vouchesReceived - start.vouchesReceived;
    if (vouchDelta > 0) {
      deltas.push({
        type: 'VOUCH_RECEIVED',
        count: vouchDelta,
      });
    }
    
    // Reviews authored
    const reviewDelta = current.reviewsAuthored - start.reviewsAuthored;
    if (reviewDelta > 0) {
      deltas.push({
        type: 'REVIEW_AUTHORED',
        count: reviewDelta,
      });
    }
    
    return deltas;
  }
  
  private calculateCPFromDeltas(deltas: ActivityDelta[]): number {
    return deltas.reduce((total, delta) => {
      const cpPerUnit = this.CP_VALUES[delta.type] || 0;
      return total + (cpPerUnit * delta.count);
    }, 0);
  }
  
  private async applyAuthenticityFilters(
    cp: number,
    address: string,
    deltas: ActivityDelta[]
  ): Promise<number> {
    let filteredCP = cp;
    
    // Check for Sybil activity
    const sybilCheck = await sybilDetector.analyzeTrustGraph(address);
    if (sybilCheck.isSybil) {
      filteredCP += this.CP_VALUES.SYBIL_FLAG;
    }
    
    // Filter AI-generated reviews
    const reviewDelta = deltas.find(d => d.type === 'REVIEW_AUTHORED');
    if (reviewDelta && reviewDelta.count > 0) {
      const reviews = await ethosClient.getReviewsAuthored(address);
      let aiReviewCount = 0;
      
      for (const review of reviews) {
        const analysis = await reviewAnalyzer.analyzeReview(review.content);
        if (analysis.isAIGenerated) {
          aiReviewCount++;
        }
      }
      
      // Deduct CP for filtered reviews
      filteredCP -= aiReviewCount * this.CP_VALUES.REVIEW_AUTHORED;
    }
    
    return filteredCP;
  }
}
```

### AI Review Quality Filter

```typescript
// lib/authenticity/reviewAnalyzer.ts

import OpenAI from 'openai';

class ReviewQualityAnalyzer {
  private openai: OpenAI;

  async analyzeReview(reviewText: string): Promise<{
    isAIGenerated: boolean;
    confidence: number;
  }> {
    const prompt = `Analyze if this review is AI-generated or human-written.
    
Review: "${reviewText}"

Respond with JSON:
{
  "isAIGenerated": boolean,
  "confidence": number (0-1),
  "reasoning": string
}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    return {
      isAIGenerated: result.isAIGenerated && result.confidence > 0.5,
      confidence: result.confidence,
    };
  }
}
```

### Sybil Detection

```typescript
// lib/authenticity/sybilDetector.ts

class SybilDetector {
  async analyzeTrustGraph(ethosAddress: string): Promise<{
    isSybil: boolean;
    mutualConnectionRatio: number;
  }> {
    // 1. Fetch all vouches given by this address
    // 2. Fetch all vouches received by this address
    // 3. Calculate mutual vouch ratio
    // 4. If ratio > 0.3 (30%), flag as Sybil
    
    const vouchesGiven = await this.getVouchesGiven(ethosAddress);
    const vouchesReceived = await this.getVouchesReceived(ethosAddress);
    
    const mutualVouches = vouchesGiven.filter(given =>
      vouchesReceived.some(received => received.from === given.to)
    );
    
    const mutualRatio = mutualVouches.length / Math.max(vouchesGiven.length, 1);
    
    return {
      isSybil: mutualRatio > 0.3,
      mutualConnectionRatio: mutualRatio,
    };
  }
}
```

### XP Award System

```typescript
// lib/progression/xpCalculator.ts

class XPCalculator {
  async awardSeasonXP(userId: string, seasonId: string): Promise<number> {
    const seasonStat = await this.getSeasonStat(userId, seasonId);
    const totalParticipants = await this.getSeasonParticipantCount(seasonId);
    
    let xpEarned = 25; // Participation bonus
    
    if (seasonStat.totalCP > 0) {
      xpEarned += 50; // Positive score bonus
    }
    
    const percentile = seasonStat.rank / totalParticipants;
    
    if (percentile <= 0.5) xpEarned += 100; // Top 50%
    if (percentile <= 0.1) xpEarned += 250; // Top 10%
    if (seasonStat.rank <= 3) xpEarned += 500; // Podium
    
    // Update user total XP and tier
    await this.updateUserXP(userId, xpEarned);
    
    return xpEarned;
  }
  
  calculateTier(totalXP: number): number {
    if (totalXP >= 50000) return 7;
    if (totalXP >= 25000) return 6;
    if (totalXP >= 10000) return 5;
    if (totalXP >= 4000) return 4;
    if (totalXP >= 1500) return 3;
    if (totalXP >= 500) return 2;
    return 1;
  }
}
```

---

## Ethos API Integration

### API Overview
- **Base URL**: `https://api.ethos.network/api/v2`
- **Required Header**: `X-Ethos-Client: repdraft@1.0` (identifies our app)
- **Authentication**: Most endpoints are public (no auth required)
- **Rate Limiting**: Include X-Ethos-Client header to avoid rate limits
- **OpenAPI Spec**: Available at `https://api.ethos.network/docs/openapi.json`
- **LLM Docs**: `https://developers.ethos.network/llms-full.txt`

### User Key Formats (Userkeys)
Ethos accepts multiple identifier formats:
- `address:0x...` - Ethereum address (PRIMARY for RepDraft)
- `profileId:123` - Ethos profile ID
- `service:discord:123` - Discord user ID
- `service:farcaster:123` - Farcaster user ID
- `service:x.com:123` - Twitter user ID
- `service:x.com:username:vitalik` - Twitter username

### API Client Implementation

```typescript
// lib/ethos/client.ts

interface EthosHeaders {
  'X-Ethos-Client': string;
  'Content-Type'?: string;
}

interface UserProfile {
  id: number;
  address: string;
  score: number;
  activities: Activity[];
  vouches: Vouch[];
  reviews: Review[];
}

interface Activity {
  id: number;
  type: 'VOUCH' | 'REVIEW' | 'SLASH' | 'SCORE_CHANGE';
  timestamp: string;
  metadata: any;
}

interface Vouch {
  id: number;
  from: string;
  to: string;
  timestamp: string;
}

interface Review {
  id: number;
  author: string;
  subject: string;
  content: string;
  timestamp: string;
}

class EthosClient {
  private baseUrl = 'https://api.ethos.network/api/v2';
  private headers: EthosHeaders = {
    'X-Ethos-Client': 'repdraft@1.0',
  };
  
  private async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        ...this.headers,
        ...options?.headers,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Ethos API error: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  }
  
  // Get user profile by address
  async getUserByAddress(address: string): Promise<UserProfile> {
    return this.fetch(`/user/by/address/${address}`);
  }
  
  // Get credibility score for an address
  async getScore(address: string): Promise<{ score: number }> {
    return this.fetch(`/score/address?address=${address}`);
  }
  
  // Get activities for a user (vouches, reviews, etc.)
  async getActivities(address: string, options?: {
    limit?: number;
    offset?: number;
    types?: string[];
  }): Promise<Activity[]> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());
    if (options?.types) params.append('types', options.types.join(','));
    
    return this.fetch(`/activities?userkey=address:${address}&${params}`);
  }
  
  // Get vouches given by a user
  async getVouchesGiven(address: string): Promise<Vouch[]> {
    return this.fetch(`/vouches/given?userkey=address:${address}`);
  }
  
  // Get vouches received by a user
  async getVouchesReceived(address: string): Promise<Vouch[]> {
    return this.fetch(`/vouches/received?userkey=address:${address}`);
  }
  
  // Get reviews authored by a user
  async getReviewsAuthored(address: string): Promise<Review[]> {
    return this.fetch(`/reviews/authored?userkey=address:${address}`);
  }
  
  // Get reviews received by a user
  async getReviewsReceived(address: string): Promise<Review[]> {
    return this.fetch(`/reviews/received?userkey=address:${address}`);
  }
  
  // List users (for scouting directory)
  // Note: Actual endpoint may vary - check API docs
  async listUsers(options: {
    limit?: number;
    offset?: number;
    sortBy?: 'score' | 'activity';
  }): Promise<UserProfile[]> {
    const params = new URLSearchParams();
    if (options.limit) params.append('limit', options.limit.toString());
    if (options.offset) params.append('offset', options.offset.toString());
    if (options.sortBy) params.append('sort', options.sortBy);
    
    // This endpoint may need to be adjusted based on actual API
    return this.fetch(`/users?${params}`);
  }
  
  // Get user statistics for a time period
  async getUserStats(address: string, startDate: Date, endDate: Date) {
    const start = startDate.toISOString();
    const end = endDate.toISOString();
    
    // Fetch activities in date range
    const activities = await this.getActivities(address);
    
    // Filter by date range and calculate stats
    const filtered = activities.filter(a => {
      const activityDate = new Date(a.timestamp);
      return activityDate >= startDate && activityDate <= endDate;
    });
    
    return {
      vouchCount: filtered.filter(a => a.type === 'VOUCH').length,
      reviewCount: filtered.filter(a => a.type === 'REVIEW').length,
      slashCount: filtered.filter(a => a.type === 'SLASH').length,
    };
  }
}

// Export singleton instance
export const ethosClient = new EthosClient();
```

### Caching Strategy for Ethos Data

```typescript
// lib/ethos/cache.ts

interface CachedUser {
  data: UserProfile;
  lastFetched: Date;
}

class EthosCache {
  private cache = new Map<string, CachedUser>();
  private TTL = 5 * 60 * 1000; // 5 minutes
  
  async getUser(address: string): Promise<UserProfile> {
    const cached = this.cache.get(address);
    
    if (cached && Date.now() - cached.lastFetched.getTime() < this.TTL) {
      return cached.data;
    }
    
    const data = await ethosClient.getUserByAddress(address);
    this.cache.set(address, {
      data,
      lastFetched: new Date(),
    });
    
    return data;
  }
  
  clearCache() {
    this.cache.clear();
  }
}

export const ethosCache = new EthosCache();
```

### Reference Resources
- **Main Docs**: https://developers.ethos.network
- **API v2 Reference**: https://developers.ethos.network/api-documentation/api-v2
- **Quickstart Guide**: https://developers.ethos.network/api-documentation/vibe-coding-quickstart
- **Example Projects**: 
  - https://github.com/trust-ethos/ethos-twitter-agent
  - https://github.com/trust-ethos/ethos-spiderchart
  - https://github.com/trust-ethos/ethos-anonymous-reviews

---

## Frontend Components Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx (Dashboard/Home)
│   ├── scout/
│   │   └── page.tsx (Browse Ethos users)
│   ├── roster/
│   │   └── page.tsx (Build/edit roster)
│   ├── leaderboard/
│   │   ├── season/page.tsx
│   │   ├── all-time/page.tsx
│   │   └── xp/page.tsx
│   ├── profile/
│   │   └── [address]/page.tsx
│   └── api/
│       └── [endpoints]/route.ts
├── components/
│   ├── ui/ (shadcn components)
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── roster/
│   │   ├── RosterBuilder.tsx
│   │   ├── RosterSlot.tsx
│   │   └── RosterSummary.tsx
│   ├── scout/
│   │   ├── UserSearchBar.tsx
│   │   ├── UserCard.tsx
│   │   └── UserDetails.tsx
│   ├── leaderboard/
│   │   ├── LeaderboardTable.tsx
│   │   └── LeaderboardRow.tsx
│   ├── scoring/
│   │   ├── ScoreBreakdown.tsx
│   │   └── ActivityFeed.tsx
│   └── profile/
│       ├── ProfileHeader.tsx
│       ├── TierBadge.tsx
│       └── StatCard.tsx
├── lib/
│   ├── scoring/
│   ├── authenticity/
│   ├── progression/
│   ├── ethos/
│   └── utils/
└── hooks/
    ├── useRoster.ts
    ├── useSeasonData.ts
    ├── useLeaderboard.ts
    └── useAuth.ts
```

---

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/repdraft"

# Redis (optional for MVP)
REDIS_URL="redis://localhost:6379"

# Ethos API
ETHOS_API_BASE_URL="https://api.ethos.network/api/v2"
ETHOS_CLIENT_ID="repdraft@1.0" # Used in X-Ethos-Client header
# Note: No API key required - most endpoints are public

# OpenAI (for AI review detection - can simplify for MVP)
OPENAI_API_KEY="sk-..." # Optional for MVP - use pattern matching instead

# App Config
NEXT_PUBLIC_APP_URL="http://localhost:3000"
SEASON_DURATION_DAYS=7
ROSTER_SIZE=5

# Wallet Connect
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=""
NEXT_PUBLIC_ALCHEMY_ID="" # For RPC provider

# Cron Secret (for Vercel Cron)
CRON_SECRET="random-secret-for-cron-auth"
```

---

## Installation & Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- pnpm (recommended) or npm

### Initial Setup

```bash
# Clone repository
git clone <repo-url>
cd repdraft

# Install dependencies
pnpm install

# Setup database
docker-compose up -d postgres redis

# Run migrations
pnpm prisma migrate dev

# Seed initial data (optional)
pnpm prisma db seed

# Start development server
pnpm dev
```

### Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "@prisma/client": "^5.19.0",
    "@tanstack/react-query": "^5.0.0",
    "wagmi": "^2.0.0",
    "viem": "^2.0.0",
    "@rainbow-me/rainbowkit": "^2.0.0",
    "zod": "^3.23.0",
    "zustand": "^4.5.0",
    "recharts": "^2.12.0",
    "date-fns": "^3.0.0",
    "openai": "^4.0.0",
    "ioredis": "^5.4.0",
    "node-cron": "^3.0.3"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "typescript": "^5.5.0",
    "prisma": "^5.19.0",
    "tailwindcss": "^3.4.0",
    "eslint": "^8.57.0",
    "prettier": "^3.3.0"
  }
}
```

---

## Key Features Implementation

### Real-Time Score Updates

```typescript
// Use Redis for caching live scores
// Update every hour via cron job
// Frontend polls /api/scores/live endpoint every 30 seconds

// lib/cache/scoreCache.ts
class ScoreCache {
  async getCachedScore(userId: string, seasonId: string): Promise<number | null> {
    const key = `score:${userId}:${seasonId}`;
    return await redis.get(key);
  }
  
  async setCachedScore(userId: string, seasonId: string, score: number): Promise<void> {
    const key = `score:${userId}:${seasonId}`;
    await redis.setex(key, 300, score); // 5 minute TTL
  }
}
```

### Roster Locking Mechanism

```typescript
// Prevent roster changes once season starts
// Check in API route:

export async function POST(req: Request) {
  const season = await getCurrentSeason();
  
  if (new Date() >= season.lockDate) {
    return Response.json(
      { error: 'Roster locked. Season has started.' },
      { status: 403 }
    );
  }
  
  // Allow roster update
}
```

### Tiebreaker Logic

```typescript
// When calculating ranks, order by:
// 1. totalCP (descending)
// 2. submittedAt (ascending - earlier submission wins)

const rankedUsers = await prisma.seasonStat.findMany({
  where: { seasonId },
  include: { user: { include: { rosters: true } } },
  orderBy: [
    { totalCP: 'desc' },
    { user: { rosters: { submittedAt: 'asc' } } }
  ]
});
```

---

## Testing Strategy

### Unit Tests
- Scoring calculation logic
- XP award calculations
- Tier progression
- Activity delta detection

### Integration Tests
- Ethos API client
- Database operations
- Cron job execution
- Authentication flow

### E2E Tests
- Roster submission flow
- Leaderboard display
- Score updates
- Season transitions

---

## Deployment

### Vercel Deployment

```bash
# Install Vercel CLI
pnpm add -g vercel

# Link project
vercel link

# Set environment variables
vercel env add DATABASE_URL
vercel env add REDIS_URL
# ... (all env vars)

# Deploy
vercel --prod
```

### Vercel Cron Configuration

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/lock-season",
      "schedule": "0 0 * * 1"
    },
    {
      "path": "/api/cron/finalize-season",
      "schedule": "15 0 * * 1"
    },
    {
      "path": "/api/cron/update-scores",
      "schedule": "0 * * * *"
    }
  ]
}
```

---

## Performance Optimization

### Database Indexing
- All foreign keys indexed
- Composite indexes on frequently queried columns
- Index on (seasonId, totalCP) for leaderboard queries

### Caching Strategy
- Redis for live scores (5-minute TTL)
- Static generation for leaderboards
- Incremental Static Regeneration (ISR) for season pages

### Query Optimization
- Use Prisma's `select` to fetch only needed fields
- Implement pagination for large datasets
- Use database aggregations instead of application-level calculations

---

## Security Considerations

### Wallet Authentication
- Verify wallet signatures on all authenticated requests
- Store only wallet addresses, no private keys
- Implement rate limiting on API routes

### API Protection
- Validate all inputs with Zod schemas
- Sanitize user-generated content
- Use CRON_SECRET for cron job endpoints
- Implement CSRF protection

### Data Privacy
- No personal information required beyond wallet address
- Transparent data usage (only public Ethos data)
- Allow users to delete their accounts

---

## Monitoring & Analytics

### Application Monitoring
- Error tracking (Sentry or similar)
- Performance monitoring (Vercel Analytics)
- Database query performance (Prisma query logging)

### Business Metrics
- Daily active users
- Roster completion rate
- Season participation rate
- XP distribution
- Score distribution

---

## Future Enhancements

### Phase 2 Features
- Private leagues
- Custom scoring rules
- Historical season replays
- Roster trading/drafting mechanism
- Mobile app (React Native)

### Advanced Analytics
- Predictive models for user performance
- Historical trend analysis
- Player recommendation engine
- Social features (follow top scouts)

---

## Development Workflow

### Git Workflow
```bash
# Feature branches
git checkout -b feature/roster-builder

# Commit convention
feat: add roster builder component
fix: resolve score calculation bug
docs: update API documentation
```

### Code Quality
- ESLint + Prettier for formatting
- TypeScript strict mode
- Pre-commit hooks (Husky)
- Pull request reviews required

### Database Migrations
```bash
# Create migration
pnpm prisma migrate dev --name add_user_tier

# Apply in production
pnpm prisma migrate deploy
```

---

## Support & Maintenance

### Documentation
- API documentation (auto-generated from code)
- Component Storybook
- User guide / FAQ
- Admin panel documentation

### Backup Strategy
- Daily database backups
- Point-in-time recovery enabled
- Backup retention: 30 days

### Update Schedule
- Security patches: Immediate
- Bug fixes: Weekly
- Feature releases: Bi-weekly
- Major versions: Quarterly

---

## Contact & Resources

**Project Repository**: TBD  
**Documentation Site**: TBD  
**API Documentation**: TBD  
**Community Discord**: TBD  

**External Resources**:
- Ethos Network: https://ethos.network
- Ethos API Docs: https://docs.ethos.network
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://prisma.io/docs

---

## Quick Start Checklist

- [ ] Install Node.js 20+
- [ ] Install PostgreSQL 15+
- [ ] Install Redis 7+
- [ ] Clone repository
- [ ] Install dependencies (`pnpm install`)
- [ ] Configure environment variables
- [ ] Run database migrations (`pnpm prisma migrate dev`)
- [ ] Start development server (`pnpm dev`)
- [ ] Access app at http://localhost:3000
- [ ] Set up Ethos API access
- [ ] Configure OpenAI API key
- [ ] Test roster submission flow
- [ ] Verify scoring calculations
- [ ] Deploy to Vercel

---

*This document serves as the complete technical specification for building RepDraft. All code examples are illustrative and should be adapted to actual Ethos API specifications and project requirements.*