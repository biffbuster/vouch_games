# RepDraft - Implementation Plan

## 🔥 2-DAY MVP SPRINT MODE 🔥

**We're building this in 48 hours. Here's the battle plan.**

### MVP Simplifications (Ship First, Optimize Later)

**What We're CUTTING for Speed:**
- ❌ Hourly cron jobs → Manual score refresh button
- ❌ OpenAI API integration → Basic pattern matching for AI reviews
- ❌ Redis caching → Direct database queries
- ❌ Complex Sybil analysis → Simple mutual vouch ratio check
- ❌ Fancy animations → Basic functional UI
- ❌ Mobile optimization → Desktop-first, mobile acceptable

**What We're KEEPING (Non-Negotiable):**
- ✅ Full database schema with Prisma
- ✅ Wallet connection with RainbowKit
- ✅ Roster building (5 members, validation)
- ✅ Season lifecycle (create, lock, finalize)
- ✅ Scoring engine with CP calculations
- ✅ Three leaderboards (Season, All-Time, XP)
- ✅ XP and tier progression
- ✅ Basic authenticity filtering

---

## Overview
Build RepDraft in 8 major phases, completing foundation to features incrementally.

---

## Phase 1: Project Setup & Database Foundation
**Goal**: Initialize the project with all dependencies and database ready

### Tasks
1. Initialize Next.js 14 project with TypeScript and App Router
2. Install all core dependencies (Prisma, Redis, TanStack Query, shadcn/ui, RainbowKit)
3. Set up Tailwind CSS configuration
4. Create Prisma schema with all models (User, Season, Roster, etc.)
5. Set up PostgreSQL connection and run initial migration
6. Configure environment variables template
7. Create basic folder structure (app/, components/, lib/, hooks/)

**Deliverable**: Working Next.js app with database connected and migrated

---

## Phase 2: Ethos API Integration
**Goal**: Connect to Ethos Network and fetch user data

### Tasks
1. Create Ethos API client (`lib/ethos/client.ts`) with required header `X-Ethos-Client: repdraft@1.0`
2. Implement key methods:
   - `getUserByAddress()` → GET `/api/v2/user/by/address/{address}`
   - `getScore()` → GET `/api/v2/score/address?address={address}`
   - `getVouchesReceived()` → GET `/api/v2/vouches/received?userkey=address:{address}`
   - `getVouchesGiven()` → GET `/api/v2/vouches/given?userkey=address:{address}`
   - `getReviewsAuthored()` → GET `/api/v2/reviews/authored?userkey=address:{address}`
   - `getActivities()` → GET `/api/v2/activities?userkey=address:{address}` (for listing users)
3. Build caching layer for Ethos data (5-minute TTL)
4. Create API endpoint: `GET /api/ethos/users` (list all users with activities)
5. Create API endpoint: `GET /api/ethos/user/[address]` (get user details)
6. Test with real Ethos addresses (e.g., vitalik.eth → 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045)

**Deliverable**: Working Ethos data fetching with cached user directory

**Reference**: https://developers.ethos.network/api-documentation/api-v2

---

## Phase 3: Season Management System
**Goal**: Implement season lifecycle (create, lock, finalize)

### Tasks
1. Create season management logic (`lib/seasons/manager.ts`)
2. Build cron job for creating new seasons (Mondays 00:30 UTC)
3. Build cron job for locking rosters (Mondays 00:00 UTC)
4. Build cron job for finalizing seasons (Mondays 00:15 UTC)
5. Create API endpoints:
   - `GET /api/seasons/current`
   - `GET /api/seasons/[seasonId]`
6. Add snapshot system for tracking user stats at season start/end

**Deliverable**: Automated season creation and management

---

## Phase 4: Roster Building & Management
**Goal**: Allow users to create and submit rosters

### Tasks
1. Create wallet connection setup with RainbowKit
2. Build user authentication system (wallet signature verification)
3. Create roster builder UI component
4. Implement roster validation (5 unique addresses, no duplicates)
5. Create API endpoints:
   - `GET /api/roster/[userId]`
   - `POST /api/roster` (submit/update roster)
6. Add roster lock enforcement (prevent changes after season starts)

**Deliverable**: Complete roster building and submission flow

---

## Phase 5: Scoring Engine
**Goal**: Calculate Credibility Points for all rosters

### Tasks
1. Build core scoring calculator (`lib/scoring/calculator.ts`)
2. Implement activity delta detection (compare snapshots)
3. Create hourly cron job to update scores during active season
4. Set up Redis caching for live scores
5. Create API endpoint: `GET /api/scores/live/[userId]/[seasonId]`
6. Build score breakdown component showing CP from each activity type

**Deliverable**: Real-time score calculation and display

---

## Phase 6: Authenticity Filters
**Goal**: Implement AI review detection and Sybil analysis

### Tasks
1. Create OpenAI integration for review quality analysis (`lib/authenticity/reviewAnalyzer.ts`)
2. Implement review filtering logic (exclude AI-generated reviews >50% confidence)
3. Build Sybil detection for vouch network analysis (`lib/authenticity/sybilDetector.ts`)
4. Apply penalties: -20 CP for Sybil flags
5. Add tooltips showing filtering status on score breakdowns
6. Integrate authenticity checks into hourly scoring updates

**Deliverable**: Automated authenticity verification system

---

## Phase 7: XP System & Leaderboards
**Goal**: Track progression and display competitive rankings

### Tasks
1. Create XP calculator (`lib/progression/xpCalculator.ts`)
2. Implement tier calculation (7 tiers based on XP thresholds)
3. Award XP at season end based on rank and performance
4. Build leaderboard components with pagination
5. Create API endpoints:
   - `GET /api/leaderboard/season/[seasonId]`
   - `GET /api/leaderboard/all-time`
   - `GET /api/leaderboard/xp`
6. Implement tiebreaker logic (earliest roster submission wins)

**Deliverable**: Complete progression system with three leaderboards

---

## Phase 8: UI Polish & User Experience
**Goal**: Complete the user interface and optimize UX

### Tasks
1. Build Scout page (browse and search Ethos users)
2. Create Dashboard showing current roster and live scores
3. Build Profile page showing user stats, tier, and history
4. Add loading states, error handling, and empty states
5. Implement responsive design for mobile
6. Add animations and transitions
7. Create tutorial/onboarding flow for new users
8. Add FAQ and help documentation

**Deliverable**: Polished, production-ready application

---

## Post-Launch: Monitoring & Optimization

### Tasks
1. Set up error tracking (Sentry)
2. Configure analytics (Vercel Analytics)
3. Monitor cron job execution
4. Optimize database queries with indexes
5. Add rate limiting to API routes
6. Implement backup strategy
7. Create admin panel for monitoring

---

## Quick Reference: Critical Paths

### Database Flow
```
Prisma Schema → Migration → Seed Data → API Routes → UI Components
```

### Scoring Flow
```
Ethos API → Snapshot → Delta Calculation → CP Assignment → Redis Cache → Frontend
```

### Season Lifecycle
```
Create Season → Users Submit Rosters → Lock Rosters → Score Updates (hourly) → Finalize → Award XP
```

### User Journey
```
Connect Wallet → Browse Users → Build Roster → Submit → Watch Scores → Earn XP → Climb Tiers
```

---

## Development Tips

1. **Start Simple**: Get each phase working with basic functionality before adding complexity
2. **Test Early**: Test database operations and API endpoints as you build them
3. **Mock Data**: Use mock Ethos data initially if API access is limited
4. **Incremental Deployment**: Deploy after each phase to catch issues early
5. **Documentation**: Document API endpoints and component props as you go

---

## Environment Dependencies

Each phase requires:
- **Phase 1-2**: Database + Ethos API access
- **Phase 3-5**: Database + Redis + Ethos API
- **Phase 6**: Database + Redis + Ethos API + OpenAI API
- **Phase 7-8**: All services

---

## Success Metrics

- [ ] Database schema complete and migrated
- [ ] Ethos users syncing successfully
- [ ] Seasons auto-create weekly
- [ ] Rosters can be submitted and locked
- [ ] Scores calculate correctly every hour
- [ ] AI review filtering working
- [ ] Sybil detection identifying patterns
- [ ] XP awarded correctly at season end
- [ ] All three leaderboards displaying
- [ ] UI responsive and polished

---

## Estimated Timeline

### 🚀 AGGRESSIVE 2-DAY BUILD SCHEDULE

**Day 1 - Foundation & Core (12-14 hours)**
- **Morning (4h)**: Phase 1 + 2 - Setup, database, Ethos integration
- **Afternoon (4h)**: Phase 3 + 4 - Seasons, roster system
- **Evening (4-6h)**: Phase 5 - Scoring engine (MVP version, skip hourly updates initially)

**Day 2 - Features & Polish (12-14 hours)**
- **Morning (4h)**: Phase 6 - Authenticity filters (simplified AI checks)
- **Afternoon (4h)**: Phase 7 - XP system and leaderboards
- **Evening (4-6h)**: Phase 8 - UI polish, testing, deployment

### Critical Shortcuts for Speed

1. **Skip Advanced Features Initially**:
   - No hourly cron updates (manual trigger or on-demand calculation)
   - Simplified AI review detection (basic keyword/pattern matching instead of OpenAI)
   - Basic Sybil detection (simple mutual vouch ratio check)
   - Skip Redis caching (use in-memory or direct DB queries)

2. **Use Mock Data**:
   - Create seed data for Ethos users if API is slow
   - Pre-populate test rosters and seasons
   - Mock vouch/review data for testing

3. **MVP UI Only**:
   - Focus on core flows: roster builder, leaderboard, dashboard
   - Skip fancy animations and complex responsive design
   - Use basic shadcn/ui components as-is

4. **Deploy Fast**:
   - Use Vercel's deploy button
   - Use free PostgreSQL (Vercel Postgres or Supabase)
   - Use Upstash Redis (free tier) or skip Redis entirely

5. **Parallel Work Possible**:
   - Build UI components while API routes are being tested
   - Style while functionality is being debugged
   - Deploy continuously to catch issues early

---

*LET'S GO. Build fast, iterate faster. We can add advanced features after the MVP is live.*