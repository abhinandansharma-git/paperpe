'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, Users, Shield, Flame, Zap, Award, Copy, Check, Link2, Share2 } from 'lucide-react';
import type { BattleContender } from '@/app/api/battles/route';

const WEEKLY_BATTLES = [
  {
    id: 'weekly-risk-adjusted',
    name: 'Weekly Risk-Adjusted Battle',
    rule: '₹10L equal capital · Ranked by Return / Drawdown + Discipline Score (not reckless leverage)',
    metricLabel: 'Scoring: Calmar + SL Discipline',
    type: 'All NSE & MCX',
    icon: '🛡️',
  },
  {
    id: 'lowest-drawdown-sprint',
    name: 'Lowest Drawdown Survivor Cup',
    rule: 'Minimum 5 closed trades · Strict ≤ 1% risk per order · Zero naked SL positions',
    metricLabel: 'Winner: Lowest Max Drawdown %',
    type: 'Discipline Cup',
    icon: '⚖️',
  },
  {
    id: 'replay-mastery',
    name: 'Morning Replay Consistency Challenge',
    rule: 'Daily AI Challenge streaks + NIFTY & BANKNIFTY historical replay drills',
    metricLabel: 'Winner: Consistency & Win Rate',
    type: 'Skill League',
    icon: '🎯',
  },
];

const CAMPUS_CREATOR_PRESETS = [
  { code: 'NIFTY-CLUB', label: 'College Finance Club Cup', host: 'Campus Finance Cell', cup: '7-Day Risk Cup' },
  { code: 'MCX-EVENING', label: 'MCX Commodity Evening Room', host: 'PaperPe MCX Guild', cup: '14-Day Commodity League' },
  { code: 'EXPIRY-ALPHA', label: 'Weekly Options Risk Room', host: 'Creator Cohort', cup: 'Weekly Options Sprint' },
];

const CUP_FORMATS = ['7-Day Risk Cup', '14-Day Expiry League', '30-Day Discipline Cup'] as const;

export default function ContestsPage() {
  const [contenders, setContenders] = useState<BattleContender[]>([]);
  const [realCount, setRealCount] = useState(0);
  const [activeRoom, setActiveRoom] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [hostInput, setHostInput] = useState('');
  const [activeHost, setActiveHost] = useState('');
  const [cupFormat, setCupFormat] = useState<string>(CUP_FORMATS[0]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedStandings, setCopiedStandings] = useState(false);
  const [copiedInviteMsg, setCopiedInviteMsg] = useState(false);

  const normalizeCode = (raw: string) =>
    raw
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const roomParam = normalizeCode(sp.get('room') || '');
      const hostParam = (sp.get('host') || '').trim().slice(0, 48);
      const cupParam = (sp.get('cup') || '').trim().slice(0, 40);
      if (roomParam) {
        setActiveRoom(roomParam);
        setRoomInput(roomParam);
      }
      if (hostParam) {
        setActiveHost(hostParam);
        setHostInput(hostParam);
      }
      if (cupParam) {
        setCupFormat(cupParam);
      }
    }
  }, []);

  useEffect(() => {
    const endpoint = activeRoom
      ? `/api/battles?room=${encodeURIComponent(activeRoom)}`
      : '/api/battles';
    fetch(endpoint, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.contenders) {
          setContenders(data.contenders);
          setRealCount(Number(data.realParticipantCount || 0));
        }
      })
      .catch(() => {
        // non-blocking
      });
  }, [activeRoom]);

  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://paperpe.in';

  const buildRoomQuery = (room: string, host: string, cup: string) => {
    const p = new URLSearchParams({ room });
    if (host.trim()) p.set('host', host.trim());
    if (cup.trim()) p.set('cup', cup.trim());
    return p.toString();
  };

  const roomQuery = activeRoom ? buildRoomQuery(activeRoom, activeHost, cupFormat) : '';
  const inviteUrl = activeRoom ? `${baseOrigin}/trade?${roomQuery}` : '';
  const standingsUrl = activeRoom ? `${baseOrigin}/contests?${roomQuery}` : '';
  const shareMessage = activeRoom
    ? [
        `Join our free ${cupFormat} hosted by ${activeHost || activeRoom} on PaperPe!`,
        `• ₹10,00,000 equal virtual capital (₹0 entry · zero real money risk)`,
        `• Practice NIFTY, BANKNIFTY, MCX Gold/Crude & Stocks with brokerage + slippage`,
        `• Ranked by Risk-Adjusted Return, Lowest Drawdown & SL Discipline`,
        `Start Trading: ${inviteUrl}`,
        `Live Standings: ${standingsUrl}`,
      ].join('\n')
    : '';

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-center">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15">
            <Trophy className="h-3.5 w-3.5" /> Community Battles · Risk-First Scoring
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">
            Everyone starts at ₹10L. Lowest drawdown wins.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            Unlike gambling contests that reward lucky all-ins, PaperPe Community Battles rank traders by risk-adjusted return, lowest max drawdown, and Stop-Loss discipline.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: Trophy, label: 'Equal Capital', value: '₹10,00,000' },
            { icon: Shield, label: 'Entry Cost', value: '₹0 Free' },
            { icon: Users, label: 'Live Active Contenders', value: `${realCount}` },
            { icon: Award, label: 'Top Metric', value: 'Risk-Adjusted' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-6">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className="rh-mono text-2xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Campus & Creator Contest Rooms */}
        <div className="mb-10 rounded-3xl border border-theme-border bg-theme-card p-6 md:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="rh-kicker inline-flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5" /> Campus &amp; Creator Contest Rooms · ₹0 Virtual Badges Only
              </p>
              <h2 className="rh-serif mt-2 text-2xl font-normal md:text-3xl">
                Launch a private battle room with an invite link.
              </h2>
              <p className="mt-1.5 text-xs leading-5 text-theme-muted">
                Create a code for your college trading club, Telegram cohort, or YouTube community. Everyone starts with ₹10L virtual capital and ranks by Risk-Adjusted Score &amp; Streak (zero cash prizes).
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CAMPUS_CREATOR_PRESETS.map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => {
                      setRoomInput(preset.code);
                      setActiveRoom(preset.code);
                      setHostInput(preset.host);
                      setActiveHost(preset.host);
                      setCupFormat(preset.cup);
                    }}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      activeRoom === preset.code
                        ? 'border-[#0d0f0d] bg-[#0d0f0d] text-[#CCFF00] dark:border-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                    }`}
                  >
                    {preset.label} ({preset.code})
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full max-w-lg space-y-3 rounded-2xl border border-theme-border bg-theme-soft p-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Club / Creator Name (e.g. SRCC Cell)"
                  value={hostInput}
                  onChange={(e) => setHostInput(e.target.value)}
                  className="rh-input text-xs"
                />
                <select
                  value={cupFormat}
                  onChange={(e) => setCupFormat(e.target.value)}
                  className="rh-input text-xs"
                >
                  {CUP_FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Room code (e.g. IITB-DESK)"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  className="rh-input rh-mono flex-1 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = normalizeCode(roomInput) || 'CAMPUS-CLUB';
                    const cleanHost = hostInput.trim() || clean;
                    setRoomInput(clean);
                    setActiveRoom(clean);
                    setHostInput(cleanHost);
                    setActiveHost(cleanHost);
                  }}
                  className="rh-pill-dark shrink-0 px-4 py-2 text-xs"
                >
                  Create Room
                </button>
                {activeRoom && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoom('');
                      setRoomInput('');
                      setActiveHost('');
                      setHostInput('');
                    }}
                    className="rounded-full border border-theme-border px-3 py-2 text-xs text-theme-muted hover:text-theme-ink"
                  >
                    Global
                  </button>
                )}
              </div>

              {activeRoom && (
                <div className="space-y-2.5 border-t border-theme-border pt-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-theme-ink">
                      Room Ready: <span className="rh-mono text-[#008f04] dark:text-[#CCFF00]">{activeRoom}</span>
                    </p>
                    <span className="rounded-full bg-theme-card px-2.5 py-0.5 text-[10px] font-medium text-theme-muted">
                      {activeHost || activeRoom} · {cupFormat}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={inviteUrl}
                      className="rh-input rh-mono flex-1 bg-theme-card text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(inviteUrl);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-theme-border bg-theme-card px-3 py-2 text-xs font-medium"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5 text-[#00C805]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedLink ? 'Copied' : 'Trade Link'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(standingsUrl);
                        setCopiedStandings(true);
                        setTimeout(() => setCopiedStandings(false), 2000);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-theme-border bg-theme-card px-3 py-1.5 text-[11px] font-medium"
                    >
                      {copiedStandings ? <Check className="h-3 w-3 text-[#00C805]" /> : <Copy className="h-3 w-3" />}
                      {copiedStandings ? 'Copied!' : 'Copy Standings URL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(shareMessage);
                        setCopiedInviteMsg(true);
                        setTimeout(() => setCopiedInviteMsg(false), 2000);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-theme-border bg-theme-card px-3 py-1.5 text-[11px] font-medium"
                    >
                      {copiedInviteMsg ? <Check className="h-3 w-3 text-[#00C805]" /> : <Copy className="h-3 w-3" />}
                      {copiedInviteMsg ? 'DM Copied!' : 'Copy WhatsApp/DM Pitch'}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-[#009E04]/40 bg-[#00C805]/10 px-3 py-1.5 text-[11px] font-semibold text-[#009E04] dark:text-[#CCFF00]"
                    >
                      <Share2 className="h-3 w-3" /> WhatsApp
                    </a>
                  </div>
                  <Link
                    href={`/trade?${roomQuery}`}
                    className="rh-pill-dark inline-flex w-full justify-center py-2 text-xs"
                  >
                    Join Room &amp; Trade Now →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <h2 className="rh-serif mb-6 flex items-center gap-2 text-3xl font-normal">
          <Zap className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" /> Weekly Battle Formats
        </h2>
        <div className="mb-12 grid gap-6 md:grid-cols-3">
          {WEEKLY_BATTLES.map((battle) => (
            <div key={battle.id} className="rh-card-light overflow-hidden">
              <div className="flex h-28 items-center justify-center bg-[#0d0f0d] text-5xl dark:bg-[#1a1e1a]">
                {battle.icon}
              </div>
              <div className="p-6">
                <span className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                  {battle.type}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{battle.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-theme-muted">{battle.rule}</p>
                <div className="mt-5 flex items-center justify-between border-t border-theme-border pt-4">
                  <span className="text-[11px] font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    {battle.metricLabel}
                  </span>
                  <Link href="/trade" className="rh-pill-dark px-4 py-2 text-xs">
                    Trade Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rh-surface-panel p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="rh-serif flex items-center gap-2 text-2xl font-normal">
                <Flame className="h-5 w-5 text-[#FF5000]" />
                {activeRoom
                  ? `${activeHost ? `${activeHost} · ` : ''}Room Standings: ${activeRoom}`
                  : 'Global Community Standings'}
              </h2>
              <p className="text-xs text-theme-muted">
                Place and close trades on /trade while signed in to appear automatically on the risk-adjusted standings.
              </p>
            </div>
            <Link href="/leaderboard" className="text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
              Full Risk Leaderboard →
            </Link>
          </div>

          {contenders.length === 0 ? (
            <div className="rounded-2xl bg-theme-soft p-6 text-center text-sm text-theme-muted">
              No closed weekly battle trades recorded yet this cycle — sign in and square off your first disciplined trade on <Link href="/trade" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">/trade</Link> to claim #1!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-theme-border text-xs uppercase text-theme-muted">
                    <th className="py-3">Rank</th>
                    <th className="py-3">Trader</th>
                    <th className="py-3 text-right">Risk Score</th>
                    <th className="py-3 text-right">Max DD</th>
                    <th className="py-3 text-right">Discipline</th>
                    <th className="py-3 text-right">Streak</th>
                    <th className="py-3 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {contenders.slice(0, 10).map((c, idx) => (
                    <tr key={c.id}>
                      <td className="rh-mono py-3 font-semibold">#{idx + 1}</td>
                      <td className="py-3 font-medium">{c.name}</td>
                      <td className="rh-mono py-3 text-right font-semibold text-[#008f04] dark:text-[#CCFF00]">{c.riskAdjustedScore}</td>
                      <td className="rh-mono py-3 text-right text-[#FF5000]">{c.maxDrawdownPct}%</td>
                      <td className="rh-mono py-3 text-right">{c.disciplineScore}/100</td>
                      <td className="rh-mono py-3 text-right">{c.streakDays}d</td>
                      <td className={`rh-mono py-3 text-right font-semibold ${c.returnPct >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                        {c.returnPct >= 0 ? '+' : ''}{c.returnPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
