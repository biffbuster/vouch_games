'use client';

import { CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

const sections = [
  { id: 'game', label: 'The Game', num: '01' },
  { id: 'protocol', label: 'Protocol', num: '02' },
  { id: 'tiers', label: 'Tiers', num: '03' },
  { id: 'scoring', label: 'Scoring', num: '04' },
  { id: 'start', label: 'Getting Started', num: '05' },
  { id: 'schedule', label: 'Schedule', num: '06' },
  { id: 'tips', label: 'Pro Tips', num: '07' },
];

export default function RulesPage() {
  const [activeSection, setActiveSection] = useState('game');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const element = document.getElementById(sections[i].id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="-mx-8 -my-10"
      style={{
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      {/* Ambient background effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 left-1/4 w-[800px] h-[800px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #0052FF 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/4 right-0 w-[600px] h-[600px] rounded-full opacity-[0.02]"
          style={{ background: 'radial-gradient(circle, #10B981 0%, transparent 70%)' }}
        />
      </div>

      {/* Sticky Section Navigation */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-center gap-1 px-4 py-3 mb-4"
        style={{
          background: 'rgba(15, 15, 15, 0.9)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.03)' }}>
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => scrollToSection(section.id)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300"
              style={{
                color: activeSection === section.id ? '#fff' : '#6a6a6a',
                background: activeSection === section.id ? '#0052FF' : 'transparent',
              }}
            >
              {section.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <div className="relative">

        {/* Hero */}
        <section className="pt-8 pb-16 px-8">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-sm font-medium tracking-[0.3em] uppercase mb-6"
              style={{ color: '#0052FF' }}
            >
              Official Rulebook
            </p>
            <h1
              className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tight mb-8"
              style={{ color: '#C1C0B6' }}
            >
              How to Play
              <br />
              <span style={{ color: '#0052FF' }}>Clout Cup</span>
            </h1>
            <p
              className="text-xl md:text-2xl leading-relaxed max-w-2xl"
              style={{ color: '#6a6a6a' }}
            >
              The weekly reputation game powered by Ethos Network.
              Scout influencers, build your roster, compete for glory.
            </p>
          </div>
        </section>

        {/* Divider line */}
        <div className="max-w-4xl mx-auto px-8">
          <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, #2a2a2a, transparent)' }} />
        </div>

        {/* What is Clout Cup */}
        <section id="game" className="py-24 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#0052FF' }}
            >
              01 — The Game
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-12 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              What is Clout Cup?
            </h2>

            <div className="space-y-8 text-lg leading-relaxed" style={{ color: '#8a8a8a' }}>
              <p>
                Clout Cup is a weekly fantasy-style competition where you draft a roster of
                <strong style={{ color: '#C1C0B6' }}> 5 Ethos Network influencers</strong> and
                earn points based on their real on-chain reputation activity. Every vouch,
                review, and interaction they receive translates into points for your team.
              </p>
              <p>
                Unlike traditional fantasy games, Clout Cup uses
                <strong style={{ color: '#0052FF' }}> verifiable on-chain data</strong> from
                the Ethos Network. This means every score is transparent, immutable, and fair.
                No hidden algorithms, no manipulation — just pure reputation metrics tracked
                on the blockchain.
              </p>
              <p>
                Each week, the competition resets. Scout wisely, draft strategically, and
                watch your roster climb the leaderboard.
              </p>
            </div>
          </div>
        </section>

        {/* What is Ethos */}
        <section id="protocol" className="py-24 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#10B981' }}
            >
              02 — The Protocol
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-12 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              Powered by Ethos Network
            </h2>

            <div className="space-y-8 text-lg leading-relaxed" style={{ color: '#8a8a8a' }}>
              <p>
                <strong style={{ color: '#C1C0B6' }}>Ethos Network</strong> is a decentralized
                reputation protocol that brings trust and credibility on-chain. Every user has a
                <strong style={{ color: '#0052FF' }}> Credibility Score</strong> calculated from
                their vouches received, reviews earned, and overall network activity.
              </p>
              <p>
                Scores range from <span style={{ color: '#DC2626' }}>0 (Untrusted)</span> to
                <span style={{ color: '#7C3AED' }}> 2600+ (Renowned)</span>. Higher scores
                indicate greater trust within the community.
              </p>
            </div>

            {/* Ethos Actions with Logos */}
            <div className="flex flex-wrap items-center justify-center gap-8 mt-16">
              {/* Vouch */}
              <div className="flex flex-col items-center group">
                <div
                  className="relative w-20 h-20 mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(0, 82, 255, 0.4))' }}
                >
                  <img
                    src="/media/vouch_logo.png"
                    alt="Vouch"
                    className="w-full h-full object-contain"
                  />
                </div>
                <img
                  src="/media/vouch_name.png"
                  alt="Vouch"
                  className="h-5 object-contain opacity-80"
                />
                <p className="text-xs mt-2" style={{ color: '#6a6a6a' }}>Trust endorsements</p>
              </div>

              {/* Positive Review */}
              <div className="flex flex-col items-center group">
                <div
                  className="relative w-20 h-20 mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(16, 185, 129, 0.4))' }}
                >
                  <img
                    src="/media/positive_review_logo.png"
                    alt="Positive Review"
                    className="w-full h-full object-contain"
                  />
                </div>
                <img
                  src="/media/positive_name.png"
                  alt="Positive"
                  className="h-5 object-contain opacity-80"
                />
                <p className="text-xs mt-2" style={{ color: '#6a6a6a' }}>Good feedback</p>
              </div>

              {/* Neutral Review */}
              <div className="flex flex-col items-center group">
                <div
                  className="relative w-20 h-20 mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(107, 114, 128, 0.4))' }}
                >
                  <img
                    src="/media/neutral_review_logo.png"
                    alt="Neutral Review"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-sm font-medium" style={{ color: '#6B7280' }}>Neutral</p>
                <p className="text-xs mt-2" style={{ color: '#6a6a6a' }}>Neutral feedback</p>
              </div>

              {/* Negative Review */}
              <div className="flex flex-col items-center group">
                <div
                  className="relative w-20 h-20 mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(220, 38, 38, 0.4))' }}
                >
                  <img
                    src="/media/negative_review_logo.svg"
                    alt="Negative Review"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-sm font-medium" style={{ color: '#DC2626' }}>Negative</p>
                <p className="text-xs mt-2" style={{ color: '#6a6a6a' }}>Bad feedback</p>
              </div>

              {/* Slash */}
              <div className="flex flex-col items-center group">
                <div
                  className="relative w-20 h-20 mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(220, 38, 38, 0.5))' }}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-5xl font-black" style={{ color: '#DC2626' }}>/</span>
                  </div>
                </div>
                <img
                  src="/media/slash_name.png"
                  alt="Slash"
                  className="h-5 object-contain opacity-80"
                />
                <p className="text-xs mt-2" style={{ color: '#6a6a6a' }}>Trust violation</p>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-4xl mx-auto px-8">
          <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, #2a2a2a, transparent)' }} />
        </div>

        {/* Reputation Tiers - Card Section */}
        <section id="tiers" className="py-32 px-8 scroll-mt-16">
          <div className="max-w-5xl mx-auto text-center">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#C9A227' }}
            >
              03 — Reputation Tiers
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-6 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              Every Player Has a Tier
            </h2>
            <p
              className="text-lg max-w-2xl mx-auto mb-20"
              style={{ color: '#6a6a6a' }}
            >
              Higher-tier players typically earn more weekly points due to their
              established trust and activity levels.
            </p>

            {/* Cards */}
            <div className="flex items-center justify-center gap-8 md:gap-16 mb-20">
              {/* Untrusted */}
              <div className="group">
                <div className="relative transition-all duration-700 ease-out group-hover:-translate-y-6 group-hover:rotate-[-2deg]">
                  <img
                    src="/media/untrusted_card.png"
                    alt="Untrusted"
                    className="w-[200px] md:w-[240px] h-auto rounded-2xl"
                    style={{ filter: 'drop-shadow(0 40px 80px rgba(220, 38, 38, 0.3))' }}
                  />
                  <div
                    className="absolute -top-4 -right-4 w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(145deg, #141414 0%, #0a0a0a 100%)',
                      border: '2px solid rgba(220, 38, 38, 0.5)',
                      boxShadow: '0 0 30px rgba(220, 38, 38, 0.4), 0 20px 40px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span
                      className="text-2xl font-black"
                      style={{ color: '#DC2626', fontFamily: "'JetBrains Mono', monospace", textShadow: '0 0 20px rgba(220,38,38,0.5)' }}
                    >
                      12
                    </span>
                  </div>
                </div>
              </div>

              {/* Reputable - Center, larger */}
              <div className="group">
                <div className="relative transition-all duration-700 ease-out group-hover:-translate-y-8">
                  <img
                    src="/media/reputable_card.jpeg"
                    alt="Reputable"
                    className="w-[220px] md:w-[280px] h-auto rounded-2xl"
                    style={{ filter: 'drop-shadow(0 50px 100px rgba(37, 99, 235, 0.35))' }}
                  />
                  <div
                    className="absolute -top-5 -right-5 w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(145deg, #141414 0%, #0a0a0a 100%)',
                      border: '2px solid rgba(37, 99, 235, 0.5)',
                      boxShadow: '0 0 40px rgba(37, 99, 235, 0.5), 0 25px 50px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span
                      className="text-3xl font-black"
                      style={{ color: '#2563EB', fontFamily: "'JetBrains Mono', monospace", textShadow: '0 0 25px rgba(37,99,235,0.6)' }}
                    >
                      54
                    </span>
                  </div>
                </div>
              </div>

              {/* Distinguished */}
              <div className="group">
                <div className="relative transition-all duration-700 ease-out group-hover:-translate-y-6 group-hover:rotate-[2deg]">
                  <img
                    src="/media/Distinguished_card.png"
                    alt="Distinguished"
                    className="w-[200px] md:w-[240px] h-auto rounded-2xl"
                    style={{ filter: 'drop-shadow(0 40px 80px rgba(16, 185, 129, 0.3))' }}
                  />
                  <div
                    className="absolute -top-4 -right-4 w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(145deg, #141414 0%, #0a0a0a 100%)',
                      border: '2px solid rgba(16, 185, 129, 0.5)',
                      boxShadow: '0 0 30px rgba(16, 185, 129, 0.4), 0 20px 40px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span
                      className="text-2xl font-black"
                      style={{ color: '#10B981', fontFamily: "'JetBrains Mono', monospace", textShadow: '0 0 20px rgba(16,185,129,0.5)' }}
                    >
                      87
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tier spectrum */}
            <div className="flex items-center justify-center gap-1 max-w-2xl mx-auto">
              {[
                { color: '#DC2626', label: 'Untrusted' },
                { color: '#F97316', label: 'Questionable' },
                { color: '#6B7280', label: 'Neutral' },
                { color: '#5A7A7A', label: 'Known' },
                { color: '#3B82F6', label: 'Established' },
                { color: '#2563EB', label: 'Reputable' },
                { color: '#22C55E', label: 'Exemplary' },
                { color: '#10B981', label: 'Distinguished' },
              ].map((tier, i) => (
                <div key={tier.label} className="flex-1 group cursor-default">
                  <div
                    className="h-2 transition-all duration-300 group-hover:h-4"
                    style={{
                      backgroundColor: tier.color,
                      borderRadius: i === 0 ? '4px 0 0 4px' : i === 7 ? '0 4px 4px 0' : '0',
                    }}
                  />
                  <p
                    className="text-[9px] mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 truncate"
                    style={{ color: tier.color }}
                  >
                    {tier.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scoring System */}
        <section id="scoring" className="py-24 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#0052FF' }}
            >
              04 — Scoring
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-12 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              How Points Work
            </h2>

            {/* Scoring explanation */}
            <div className="space-y-6 text-lg leading-relaxed mb-16" style={{ color: '#8a8a8a' }}>
              <p>
                Your roster earns points based on <strong style={{ color: '#C1C0B6' }}>real-time on-chain activity</strong> from
                Ethos Network. Every time one of your drafted players receives a vouch, review, or slash during the
                competition week, those interactions are tracked and converted into Clout Cup points.
              </p>
              <p>
                We pull data directly from the <strong style={{ color: '#0052FF' }}>Ethos Protocol API</strong>, which
                records all reputation activity on-chain. This includes vouches (trust endorsements), reviews (positive,
                neutral, or negative feedback), and slashes (trust violations). Each action type has a different point
                value based on its significance to reputation.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-16 mb-20">
              {/* Earning */}
              <div>
                <p
                  className="text-sm font-semibold tracking-wider uppercase mb-8"
                  style={{ color: '#10B981' }}
                >
                  Earning Points
                </p>
                <div className="space-y-6">
                  {[
                    { action: 'Vouch Received', points: '+5', desc: 'Someone vouches for your player' },
                    { action: 'Positive Review', points: '+3', desc: 'Good feedback on an interaction' },
                    { action: 'Neutral Review', points: '0', desc: 'No impact on score' },
                  ].map((item) => (
                    <div key={item.action} className="pb-6" style={{ borderBottom: '1px solid #1a1a1a' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base font-medium" style={{ color: '#C1C0B6' }}>{item.action}</span>
                        <span
                          className="text-2xl font-black"
                          style={{
                            color: item.points.startsWith('+') ? '#10B981' : '#6a6a6a',
                            fontFamily: "'JetBrains Mono', monospace",
                          }}
                        >
                          {item.points}
                        </span>
                      </div>
                      <p className="text-sm" style={{ color: '#6a6a6a' }}>{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Losing */}
              <div>
                <p
                  className="text-sm font-semibold tracking-wider uppercase mb-8"
                  style={{ color: '#DC2626' }}
                >
                  Losing Points
                </p>
                <div className="space-y-6">
                  {[
                    { action: 'Negative Review', points: '-10', desc: 'Bad feedback damages reputation' },
                    { action: 'Vouch Removed', points: '-5', desc: 'Someone withdraws their trust' },
                    { action: 'Slash Received', points: '-15', desc: 'Severe trust violation penalty' },
                  ].map((item) => (
                    <div key={item.action} className="pb-6" style={{ borderBottom: '1px solid #1a1a1a' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base font-medium" style={{ color: '#C1C0B6' }}>{item.action}</span>
                        <span
                          className="text-2xl font-black"
                          style={{ color: '#DC2626', fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {item.points}
                        </span>
                      </div>
                      <p className="text-sm" style={{ color: '#6a6a6a' }}>{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Scoring Strategy */}
            <h3
              className="text-2xl md:text-3xl font-bold mb-6"
              style={{ color: '#C1C0B6' }}
            >
              Picking Winners
            </h3>

            <div className="space-y-6 text-lg leading-relaxed mb-12" style={{ color: '#8a8a8a' }}>
              <p>
                The key to scoring well is drafting players with <strong style={{ color: '#C1C0B6' }}>high organic activity</strong>.
                Look for users who regularly receive vouches and positive reviews from genuine community members. A player with
                a moderate Ethos score but consistent weekly activity will often outperform a high-score player who is dormant.
              </p>
              <p>
                Check each player's <strong style={{ color: '#0052FF' }}>recent activity feed</strong> before drafting. Players who
                are actively engaging — giving vouches, participating in reviews, building connections — tend to receive more
                interactions in return. Momentum matters.
              </p>
            </div>

            {/* AI Filter - integrated naturally */}
            <h3
              className="text-2xl md:text-3xl font-bold mb-6"
              style={{ color: '#C1C0B6' }}
            >
              Fair Play & AI Filtering
            </h3>

            <div className="space-y-6 text-lg leading-relaxed" style={{ color: '#8a8a8a' }}>
              <p>
                Clout Cup uses an <strong style={{ color: '#0052FF' }}>AI filtering system</strong> to ensure all points come from
                genuine reputation activity. The filter analyzes incoming vouches and reviews before awarding points, detecting
                and excluding suspicious patterns like coordinated vouch farming, bot activity, and review manipulation.
              </p>
              <p>
                This means you should focus on drafting players with <strong style={{ color: '#10B981' }}>authentic reputations</strong> —
                those who earn trust through real interactions, not artificial inflation. Players with organic activity histories
                are more likely to generate consistent, countable points throughout the week.
              </p>
              <p>
                When scouting, avoid players whose recent activity shows sudden spikes from unknown accounts or repetitive
                patterns. The AI will filter these out, leaving you with zero points for those interactions. Instead, prioritize
                players with steady, diverse engagement from established community members.
              </p>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-4xl mx-auto px-8">
          <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, #2a2a2a, transparent)' }} />
        </div>

        {/* How to Play */}
        <section id="start" className="py-24 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#C9A227' }}
            >
              05 — Getting Started
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-16 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              Four Steps to Victory
            </h2>

            <div className="space-y-16">
              {[
                {
                  num: '01',
                  title: 'Scout Players',
                  desc: 'Browse the Ethos Network and analyze player stats. Look for active users with consistent vouch and review activity.',
                  color: '#0052FF',
                },
                {
                  num: '02',
                  title: 'Draft Your Roster',
                  desc: 'Select 5 players for your weekly roster. Balance high-reputation veterans with rising stars who might surprise.',
                  color: '#C9A227',
                },
                {
                  num: '03',
                  title: 'Watch & Compete',
                  desc: 'Track your roster\'s performance throughout the week. Points update in real-time as your players earn reputation.',
                  color: '#10B981',
                },
                {
                  num: '04',
                  title: 'Climb the Leaderboard',
                  desc: 'Compete against other managers. Top performers earn rewards and recognition each week.',
                  color: '#8B5CF6',
                },
              ].map((step) => (
                <div key={step.num} className="flex gap-8 items-start">
                  <span
                    className="text-6xl font-black opacity-20 leading-none"
                    style={{ color: step.color, fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {step.num}
                  </span>
                  <div className="pt-2">
                    <h3
                      className="text-2xl font-bold mb-3"
                      style={{ color: '#C1C0B6' }}
                    >
                      {step.title}
                    </h3>
                    <p className="text-base leading-relaxed" style={{ color: '#6a6a6a' }}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section id="schedule" className="py-24 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#0052FF' }}
            >
              06 — Schedule
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-16 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              Weekly Timeline
            </h2>

            <div className="grid md:grid-cols-3 gap-12">
              {[
                { label: 'Roster Lock', time: 'Monday 12:00 UTC', sub: 'Draft before lockout', color: '#0052FF' },
                { label: 'Competition', time: 'Mon — Sun', sub: 'Points accumulate', color: '#10B981' },
                { label: 'Results', time: 'Sunday 23:59 UTC', sub: 'Winners announced', color: '#C9A227' },
              ].map((item) => (
                <div key={item.label}>
                  <p
                    className="text-xs font-semibold tracking-wider uppercase mb-3"
                    style={{ color: item.color }}
                  >
                    {item.label}
                  </p>
                  <p
                    className="text-2xl font-bold mb-2"
                    style={{ color: '#C1C0B6' }}
                  >
                    {item.time}
                  </p>
                  <p className="text-sm" style={{ color: '#6a6a6a' }}>{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-4xl mx-auto px-8">
          <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, #2a2a2a, transparent)' }} />
        </div>

        {/* Pro Tips */}
        <section id="tips" className="py-24 pb-32 px-8 scroll-mt-16">
          <div className="max-w-4xl mx-auto">
            <p
              className="text-xs font-semibold tracking-[0.25em] uppercase mb-4"
              style={{ color: '#10B981' }}
            >
              07 — Pro Tips
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold mb-16 leading-tight"
              style={{ color: '#C1C0B6' }}
            >
              Winning Strategies
            </h2>

            <div className="space-y-6">
              {[
                'Look for players who are actively giving vouches — they often receive them in return.',
                'Higher Ethos scores don\'t always mean more weekly points. Activity matters more than reputation.',
                'Diversify your roster across different reputation tiers to minimize risk.',
                'Check a player\'s recent activity before drafting — dormant accounts won\'t earn points.',
                'Watch the meta: players who just received attention often continue trending.',
              ].map((tip, i) => (
                <div key={i} className="flex gap-4 items-start pb-6" style={{ borderBottom: '1px solid #1a1a1a' }}>
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-1" style={{ color: '#10B981' }} />
                  <p className="text-base leading-relaxed" style={{ color: '#8a8a8a' }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
