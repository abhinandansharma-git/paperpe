'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Heart,
  Instagram,
  MessageCircle,
  Radio,
  RefreshCw,
  Send,
  TrendingUp,
  Users,
  Youtube,
} from 'lucide-react';
import { getFirebaseAuth } from '@/lib/firebase/client';
import type { VisibilityReport } from '@/lib/analytics/visibility';

const MIGRATION_SQL = `CREATE TABLE IF NOT EXISTS organic_visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  host VARCHAR(120) NOT NULL,
  path VARCHAR(300) NOT NULL,
  referrer_source VARCHAR(60) NOT NULL DEFAULT 'direct',
  referrer_host VARCHAR(150),
  utm_source VARCHAR(100),
  utm_medium VARCHAR(100),
  utm_campaign VARCHAR(120),
  device_type VARCHAR(20) NOT NULL DEFAULT 'desktop',
  visitor_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_organic_visits_created_at ON organic_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_organic_visits_host ON organic_visits(host);
CREATE INDEX IF NOT EXISTS idx_organic_visits_source ON organic_visits(referrer_source);

ALTER TABLE organic_visits ENABLE ROW LEVEL SECURITY;`;

function formatIstTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function shortDateLabel(yyyyMmDd: string): string {
  const parts = yyyyMmDd.split('-');
  if (parts.length !== 3) return yyyyMmDd;
  return `${parts[2]}/${parts[1]}`;
}

/** Real-time multi-channel organic visibility dashboard panel for PaperPe Admin. */
export default function OrganicVisibilityPanel() {
  const [report, setReport] = useState<VisibilityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [copiedSql, setCopiedSql] = useState(false);

  const loadVisibility = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const token = await getFirebaseAuth()?.currentUser?.getIdToken();
      if (!token) throw new Error('Sign in again to refresh activity.');
      const res = await fetch('/api/admin/visibility', {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || `HTTP ${res.status}`);
      } else {
        setReport(json);
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load organic visibility telemetry');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVisibility(false);
  }, [loadVisibility]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      loadVisibility(false);
    }, 30_000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadVisibility]);

  const copyMigrationSql = async () => {
    try {
      await navigator.clipboard.writeText(MIGRATION_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      // Clipboard fallback not needed
    }
  };

  if (loading && !report) {
    return (
      <div className="rh-surface-panel p-14 text-center">
        <RefreshCw className="w-7 h-7 animate-spin text-[#009E04] dark:text-[#CCFF00] mx-auto mb-3" />
        <p className="text-sm text-theme-muted">Fetching live telemetry from Instagram, Facebook, YouTube, Telegram & Supabase...</p>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="rh-surface-panel p-8 border border-[#FF5000]/40 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-[#e04400] dark:text-[#FF5000] mx-auto" />
        <p className="text-sm font-medium text-theme-ink">{error}</p>
        <button onClick={() => loadVisibility(true)} className="rh-pill-dark px-4 py-2 text-xs">
          Retry Live Sync
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { channels, publishing, productFunnel, websiteTraffic } = report;
  const totalSocialAudience =
    (channels.instagram.followers ?? 0) +
    (channels.youtube.subscribersCount ?? 0) +
    (channels.telegram.members ?? 0) +
    (channels.facebook.followers ?? 0);

  const maxTimelinePosts = Math.max(
    1,
    ...publishing.dailyTimeline.map((d) => d.posted + d.errors)
  );
  const maxDailySignups = Math.max(1, ...productFunnel.dailySignups.map((d) => d.signups));

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-amber-600">{error} Showing the last successful report.</p>}
      {/* Live Status & Controls Header */}
      <div className="rh-surface-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#00C805]/15 text-[#009E04] dark:text-[#CCFF00]">
            <Radio className="w-4 h-4" />
            {autoRefresh && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00C805] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00C805]" />
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-theme-ink text-base">Real-Time Organic Visibility</h2>
              <span className="rh-mono text-xs px-2 py-0.5 rounded-full bg-[#00C805]/15 text-[#009E04] dark:text-[#CCFF00]">
                {totalSocialAudience.toLocaleString('en-IN')} Total Social Reach
              </span>
            </div>
            <p className="text-xs text-theme-muted mt-0.5">
              Last updated {formatIstTime(report.generatedAt)} IST
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              autoRefresh
                ? 'bg-[#00C805]/15 border-[#00C805]/40 text-[#009E04] dark:text-[#CCFF00]'
                : 'bg-theme-soft border-theme-border text-theme-muted hover:text-theme-ink'
            }`}
          >
            Auto-refresh 30s: {autoRefresh ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => loadVisibility(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 bg-theme-soft hover:bg-theme-elevated text-theme-ink border border-theme-border px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Sync Now
          </button>
        </div>
      </div>

      {/* 5 Live Channel & Product KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Instagram */}
        <div className="rh-card-light p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Instagram</span>
            <Instagram className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
          </div>
          {channels.instagram.status === 'live' ? (
            <>
              <p className="rh-mono text-2xl font-bold text-theme-ink">
                {channels.instagram.followers?.toLocaleString('en-IN') ?? '—'}
              </p>
              <p className="text-xs text-theme-muted mt-1">
                @{channels.instagram.username} · {channels.instagram.mediaCount ?? 0} posts
              </p>
              <div className="mt-3 pt-2.5 border-t border-theme-border flex items-center justify-between text-xs text-theme-muted">
                <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-[#e04400] dark:text-[#FF5000]" /> {channels.instagram.recentLikes} likes</span>
                <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {channels.instagram.recentComments}</span>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#e04400] dark:text-[#FF5000]">{channels.instagram.error || 'Unavailable'}</p>
          )}
        </div>

        {/* YouTube */}
        <div className="rh-card-light p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-muted">YouTube Shorts</span>
            <Youtube className="w-4 h-4 text-[#e04400] dark:text-[#FF5000]" />
          </div>
          {channels.youtube.status === 'live' ? (
            <>
              <p className="rh-mono text-2xl font-bold text-theme-ink">
                {channels.youtube.subscribersCount !== null ? channels.youtube.subscribersCount.toLocaleString('en-IN') : '—'}
              </p>
              <p className="text-xs text-theme-muted mt-1">
                {channels.youtube.handle} · {channels.youtube.videosLabel || `${channels.youtube.recentShorts.length} shorts`}
              </p>
              <div className="mt-3 pt-2.5 border-t border-theme-border flex items-center justify-between text-xs text-theme-muted">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3 text-[#009E04] dark:text-[#CCFF00]" /> {channels.youtube.shortsTotalViews.toLocaleString('en-IN')} Short views</span>
                <a
                  href={`https://www.youtube.com/${channels.youtube.handle}/shorts`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-theme-ink"
                  aria-label="Open YouTube channel"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#e04400] dark:text-[#FF5000]">{channels.youtube.error || 'Unavailable'}</p>
          )}
        </div>

        {/* Telegram */}
        <div className="rh-card-light p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Telegram</span>
            <Send className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
          </div>
          {channels.telegram.status === 'live' ? (
            <>
              <p className="rh-mono text-2xl font-bold text-theme-ink">
                {channels.telegram.members?.toLocaleString('en-IN') ?? '—'}
              </p>
              <p className="text-xs text-theme-muted mt-1">
                @{channels.telegram.username || 'paperpe_in'} members
              </p>
              <div className="mt-3 pt-2.5 border-t border-theme-border flex items-center justify-between text-xs text-theme-muted">
                <span className="truncate max-w-[140px]">Live Bot API</span>
                {channels.telegram.inviteLink && (
                  <a href={channels.telegram.inviteLink} target="_blank" rel="noreferrer" className="hover:text-theme-ink">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-[#e04400] dark:text-[#FF5000]">{channels.telegram.error || 'Unavailable'}</p>
          )}
        </div>

        {/* Facebook */}
        <div className="rh-card-light p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Facebook Page</span>
            <Globe className="w-4 h-4 text-theme-muted" />
          </div>
          {channels.facebook.status === 'live' ? (
            <>
              <p className="rh-mono text-2xl font-bold text-theme-ink">
                {channels.facebook.followers?.toLocaleString('en-IN') ?? '0'}
              </p>
              <p className="text-xs text-theme-muted mt-1">
                {channels.facebook.name || 'PaperPe'} · {channels.facebook.fans ?? 0} page likes
              </p>
              <div className="mt-3 pt-2.5 border-t border-theme-border flex items-center justify-between text-xs text-theme-muted">
                <span>Graph API v21</span>
                {channels.facebook.link && (
                  <a href={channels.facebook.link} target="_blank" rel="noreferrer" className="hover:text-theme-ink">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-[#e04400] dark:text-[#FF5000]">{channels.facebook.error || 'Unavailable'}</p>
          )}
        </div>

        {/* Organic Signups & Product Activation */}
        <div className="rh-card-light p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Registered accounts</span>
            <Users className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
          </div>
          <p className="rh-mono text-2xl font-bold text-theme-ink">
            {productFunnel.totalUsers.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#009E04] dark:text-[#CCFF00] mt-1">
            {productFunnel.dailySignups.at(-1)?.signups} today (IST) · {productFunnel.signups24h} in 24h · {productFunnel.signups7d} in 7d
          </p>
          <div className="mt-3 pt-2.5 border-t border-theme-border flex items-center justify-between text-xs text-theme-muted">
            <span>{productFunnel.totalPaperTrades?.toLocaleString('en-IN') ?? 'Unavailable'} paper trades</span>
            <span>{productFunnel.downloadsCount ?? 'Unavailable'} downloads</span>
          </div>
        </div>
      </div>

      {/* Charts Row: Publishing Cadence + Signup Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7-Day Publishing Velocity */}
        <div className="rh-surface-panel p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h3 className="font-semibold text-theme-ink text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
                7-Day Social Distribution Velocity
              </h3>
              <p className="text-xs text-theme-muted mt-0.5">
                {publishing.posted24h} dispatches in 24h · {publishing.succeeded7d} succeeded / {publishing.errors7d} errors in 7d
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4 pb-2 border-b border-theme-border">
            {publishing.dailyTimeline.map((day) => {
              const postHeight = Math.round((day.posted / maxTimelinePosts) * 100);
              const errHeight = Math.round((day.errors / maxTimelinePosts) * 100);
              return (
                <div key={day.date} className="flex flex-col items-center h-full justify-end gap-1 group">
                  <span className="rh-mono text-[10px] text-theme-muted">
                    {day.posted}{day.errors > 0 ? `+${day.errors}e` : ''}
                  </span>
                  <div className="w-full max-w-[28px] flex flex-col justify-end h-20 bg-theme-soft rounded-md overflow-hidden">
                    {day.errors > 0 && (
                      <div
                        style={{ height: `${Math.max(8, errHeight)}%` }}
                        className="w-full bg-[#FF5000]/80"
                        title={`${day.date}: ${day.errors} errors`}
                      />
                    )}
                    {day.posted > 0 && (
                      <div
                        style={{ height: `${Math.max(8, postHeight)}%` }}
                        className="w-full bg-[#009E04] dark:bg-[#CCFF00]"
                        title={`${day.date}: ${day.posted} published`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-theme-muted">{shortDateLabel(day.date)}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {publishing.byPlatform7d.map((p) => (
              <span
                key={p.platform}
                className="text-xs px-2.5 py-1 rounded-full bg-theme-soft border border-theme-border text-theme-ink rh-mono"
              >
                {p.platform}: {p.posted} ok{p.errors > 0 ? ` / ${p.errors} err` : ''}
              </span>
            ))}
          </div>
        </div>

        {/* 7-Day Organic Signups + Funnel */}
        <div className="rh-surface-panel p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h3 className="font-semibold text-theme-ink text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
                7-Day Organic User Signups & Activation
              </h3>
              <p className="text-xs text-theme-muted mt-0.5">
                Verified accounts & live simulator usage from Supabase
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4 pb-2 border-b border-theme-border">
            {productFunnel.dailySignups.map((day) => {
              const barPct = Math.round((day.signups / maxDailySignups) * 100);
              return (
                <div key={day.date} className="flex flex-col items-center h-full justify-end gap-1">
                  <span className="rh-mono text-[10px] text-theme-muted">{day.signups}</span>
                  <div className="w-full max-w-[28px] flex flex-col justify-end h-20 bg-theme-soft rounded-md overflow-hidden">
                    {day.signups > 0 && (
                      <div
                        style={{ height: `${Math.max(10, barPct)}%` }}
                        className="w-full bg-[#009E04] dark:bg-[#CCFF00]"
                        title={`${day.date}: ${day.signups} signups`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-theme-muted">{shortDateLabel(day.date)}</span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-theme-soft rounded-xl p-3 border border-theme-border">
              <p className="text-[11px] text-theme-muted">Paper Trades (7d)</p>
              <p className="rh-mono text-base font-bold text-theme-ink mt-0.5">
                {productFunnel.trades7d?.toLocaleString('en-IN') ?? 'Unavailable'}
              </p>
            </div>
            <div className="bg-theme-soft rounded-xl p-3 border border-theme-border">
              <p className="text-[11px] text-theme-muted">Waitlist Leads</p>
              <p className="rh-mono text-base font-bold text-theme-ink mt-0.5">
                {productFunnel.waitlistCount?.toLocaleString('en-IN') ?? 'Unavailable'}
              </p>
            </div>
            <div className="bg-theme-soft rounded-xl p-3 border border-theme-border">
              <p className="text-[11px] text-theme-muted">Tool Downloads</p>
              <p className="rh-mono text-base font-bold text-theme-ink mt-0.5">
                {productFunnel.downloadsCount?.toLocaleString('en-IN') ?? 'Unavailable'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="rh-surface-panel p-6">
        <h3 className="font-semibold text-theme-ink">End-of-article buttons · Last 7 days</h3>
        <p className="mt-1 text-xs text-theme-muted">
          Each new PaperPe profile counts once against the last signup or trading click in the same tab within 30 minutes.
          Telegram counts outbound clicks only.
        </p>
        {websiteTraffic.articleActions ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{['Button', 'Clicks', 'New profiles', 'Signup rate'].map(label =>
                <th key={label} scope="col" className="whitespace-nowrap p-2 text-xs text-theme-muted">{label}</th>
              )}</tr></thead>
              <tbody>{websiteTraffic.articleActions.map(({action, label, clicks, registrations}) => (
                <tr key={action} className="border-t border-theme-border">
                  <th scope="row" className="p-2 font-medium">{label}</th>
                  <td className="rh-mono p-2">{clicks}</td>
                  <td className="rh-mono p-2">{action === 'telegram' ? '—' : registrations}</td>
                  <td className="rh-mono p-2">{action === 'telegram' || !clicks ? '—' : (100 * registrations / clicks).toFixed(1) + '%'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p role="alert" className="mt-3 text-sm text-theme-muted">Button activity is unavailable.</p>}
      </section>

      {/* Live Website & Subdomain Organic Traffic */}
      <div className="rh-surface-panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold text-theme-ink text-sm flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00]" />
              Live Website & 23 Subdomain Traffic (paperpe.in & *.paperpe.in)
            </h3>
            <p className="text-xs text-theme-muted mt-0.5">
              First-party privacy-safe beacon tracking search, social referrers & UTM campaigns
            </p>
          </div>
          {websiteTraffic.tableReady && (
            <div className="flex items-center gap-3 text-xs rh-mono">
              <span className="px-2.5 py-1 rounded-full bg-[#00C805]/15 text-[#009E04] dark:text-[#CCFF00]">
                {websiteTraffic.live5mVisitors} Live (5m)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-theme-soft border border-theme-border text-theme-ink">
                {websiteTraffic.views24h} views (24h)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-theme-soft border border-theme-border text-theme-ink">
                {websiteTraffic.uniqueVisitors7d} visitors (7d)
              </span>
            </div>
          )}
        </div>

        {!websiteTraffic.tableReady ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-theme-ink">
                Beacon code is wired into <code className="rh-mono">app/layout.tsx</code> and <code className="rh-mono">/api/analytics/visit</code>. Run this one-time SQL in Supabase SQL Editor to start storing live subdomain hits:
              </p>
              <button
                onClick={copyMigrationSql}
                className="flex items-center gap-1.5 bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSql ? 'Copied SQL!' : 'Copy Migration SQL'}
              </button>
            </div>
            <pre className="rh-mono text-[11px] bg-theme-bg border border-theme-border rounded-lg p-3 overflow-x-auto text-theme-muted">
              {MIGRATION_SQL}
            </pre>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Attribution Sources */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Traffic Sources (7d)
              </p>
              {websiteTraffic.sources.length === 0 ? (
                <p className="text-xs text-theme-muted py-4">Waiting for first live pageviews...</p>
              ) : (
                websiteTraffic.sources.map((src) => (
                  <div key={src.source} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="capitalize font-medium text-theme-ink">{src.source}</span>
                      <span className="rh-mono text-theme-muted">{src.count} ({src.sharePct}%)</span>
                    </div>
                    <div className="h-1.5 bg-theme-soft rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#009E04] dark:bg-[#CCFF00]"
                        style={{ width: `${Math.max(4, src.sharePct)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Top Hosts & Pages */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Top Subdomains & Pages (7d)
              </p>
              {websiteTraffic.topPaths.length === 0 ? (
                <p className="text-xs text-theme-muted py-4">No page hits logged yet</p>
              ) : (
                <div className="space-y-1.5">
                  {websiteTraffic.topPaths.slice(0, 7).map((item) => (
                    <div
                      key={item.path}
                      className="flex items-center justify-between text-xs bg-theme-soft rounded-lg px-3 py-1.5 border border-theme-border"
                    >
                      <span className="rh-mono truncate max-w-[210px] text-theme-ink">{item.path}</span>
                      <span className="rh-mono font-semibold text-[#009E04] dark:text-[#CCFF00]">{item.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Visit Stream */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Live Pageview Stream
              </p>
              {websiteTraffic.recentVisits.length === 0 ? (
                <p className="text-xs text-theme-muted py-4">No recent visits recorded yet</p>
              ) : (
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {websiteTraffic.recentVisits.slice(0, 8).map((v, idx) => (
                    <div
                      key={`${v.createdAt}-${idx}`}
                      className="flex items-center justify-between text-xs bg-theme-soft rounded-lg px-3 py-1.5 border border-theme-border"
                    >
                      <div className="min-w-0">
                        <p className="rh-mono truncate text-theme-ink">{v.host}{v.path}</p>
                        <p className="text-[11px] text-theme-muted capitalize">
                          {v.source} · {v.device}
                        </p>
                      </div>
                      <span className="text-[10px] text-theme-muted whitespace-nowrap ml-2">
                        {formatIstTime(v.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {websiteTraffic.tableReady && (
        <section className="rh-surface-panel p-6">
          <h3 className="font-semibold text-theme-ink">Campaign traffic · 7 days</h3>
          <p className="mt-1 text-xs text-theme-muted">Top tagged links by distinct browser ID across the latest recorded visits. Counts show website traffic, not social impressions.</p>
          {websiteTraffic.campaigns?.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr>{['Source', 'Medium', 'Campaign', 'Browsers', 'Views'].map(label =>
                  <th key={label} scope="col" className="p-2 text-xs text-theme-muted">{label}</th>
                )}</tr></thead>
                <tbody>{websiteTraffic.campaigns.map(row => (
                  <tr key={JSON.stringify([row.source, row.medium, row.campaign])} className="border-t border-theme-border">
                    <td className="p-2">{row.source}</td><td className="p-2">{row.medium}</td>
                    <td className="p-2 break-all">{row.campaign}</td>
                    <td className="rh-mono p-2">{row.visitors}</td><td className="rh-mono p-2">{row.views}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <p className="mt-3 text-sm text-theme-muted">No tagged visits yet.</p>}
        </section>
      )}

      {/* Content Performance: Instagram + YouTube Shorts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Instagram Media */}
        <div className="rh-surface-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-theme-ink text-sm">Recent Instagram Posts & Reels</h3>
              {channels.instagram.insightsNote && (
                <p className="text-[11px] text-theme-muted mt-0.5">{channels.instagram.insightsNote}</p>
              )}
            </div>
            {channels.instagram.username && (
              <a
                href={`https://instagram.com/${channels.instagram.username}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#009E04] dark:text-[#CCFF00] hover:underline flex items-center gap-1"
              >
                Open IG <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="space-y-2.5">
            {channels.instagram.recentMedia.length === 0 ? (
              <p className="text-xs text-theme-muted py-6 text-center">No Instagram media returned</p>
            ) : (
              channels.instagram.recentMedia.map((m) => (
                <a
                  key={m.id}
                  href={m.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-theme-soft hover:bg-theme-elevated border border-theme-border transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {m.thumbnailUrl ? (
                      <img src={m.thumbnailUrl} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-theme-bg border border-theme-border shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-theme-ink truncate">{m.caption || '(No caption)'}</p>
                      <p className="text-[11px] text-theme-muted mt-0.5">
                        {m.productType} · {formatIstTime(m.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rh-mono text-xs shrink-0 text-theme-ink">
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-[#e04400] dark:text-[#FF5000]" /> {m.likes}</span>
                    <span className="flex items-center gap-1 text-theme-muted"><MessageCircle className="w-3 h-3" /> {m.comments}</span>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>

        {/* Recent YouTube Shorts */}
        <div className="rh-surface-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-theme-ink text-sm">YouTube Shorts Live Performance</h3>
              <p className="text-[11px] text-theme-muted mt-0.5">
                Live view counts from youtube.com/{channels.youtube.handle}/shorts
              </p>
            </div>
            <a
              href={`https://youtube.com/${channels.youtube.handle}/shorts`}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-[#009E04] dark:text-[#CCFF00] hover:underline flex items-center gap-1"
            >
              Open Shorts <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="space-y-2.5">
            {channels.youtube.recentShorts.length === 0 ? (
              <p className="text-xs text-theme-muted py-6 text-center">No Shorts discovered on public channel page</p>
            ) : (
              channels.youtube.recentShorts.map((s) => (
                <a
                  key={s.videoId}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-theme-soft hover:bg-theme-elevated border border-theme-border transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={s.thumbnailUrl} alt="" className="w-10 h-14 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-theme-ink line-clamp-2">{s.title}</p>
                      <p className="rh-mono text-[10px] text-theme-muted mt-0.5">{s.videoId}</p>
                    </div>
                  </div>
                  <span className="rh-mono text-xs font-semibold text-[#009E04] dark:text-[#CCFF00] whitespace-nowrap flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {s.views.toLocaleString('en-IN')}
                  </span>
                </a>
              ))
            )}
          </div>
        </div>
      </div>

      {/* X RSS + Google Search Console + Recent Automation Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* X & SEO Integrations Status */}
        <div className="rh-surface-panel p-6 space-y-4">
          <h3 className="font-semibold text-theme-ink text-sm">Connected Feeds & Search</h3>

          <div className="p-3.5 rounded-xl bg-theme-soft border border-theme-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-theme-ink">X ({channels.x.handle}) RSS Feed</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-theme-bg border border-theme-border text-theme-muted">RSS Ready</span>
            </div>
            <p className="text-[11px] text-theme-muted">{channels.x.note}</p>
            <div className="flex gap-3 pt-1 text-[11px]">
              <a href={channels.x.rssPostsFeed} target="_blank" rel="noreferrer" className="text-[#009E04] dark:text-[#CCFF00] hover:underline">
                Posts RSS
              </a>
              <a href={channels.x.rssReelsFeed} target="_blank" rel="noreferrer" className="text-[#009E04] dark:text-[#CCFF00] hover:underline">
                Reels RSS
              </a>
              <a href="https://x.com/paperpe_in" target="_blank" rel="noreferrer" className="text-theme-muted hover:text-theme-ink">
                Open @paperpe_in
              </a>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-theme-soft border border-theme-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-theme-ink">Google Search Console</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-theme-bg border border-theme-border text-theme-muted">
                External UI
              </span>
            </div>
            <p className="text-[11px] text-theme-muted">{channels.searchConsole.note}</p>
            <a
              href="https://search.google.com/search-console?resource_id=sc-domain:paperpe.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-[#009E04] dark:text-[#CCFF00] hover:underline pt-1"
            >
              Open Search Console for paperpe.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Recent Social Automation Log */}
        <div className="rh-surface-panel p-6 lg:col-span-2">
          <h3 className="font-semibold text-theme-ink text-sm mb-3">Recent Automation Dispatches (4× Daily)</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {publishing.recentEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-theme-soft border border-theme-border text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {ev.success ? (
                    <CheckCircle2 className="w-4 h-4 text-[#009E04] dark:text-[#CCFF00] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#e04400] dark:text-[#FF5000] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rh-mono font-semibold uppercase text-[11px] text-theme-ink">{ev.platform}</span>
                      <span className="text-theme-muted truncate">{ev.topic}</span>
                    </div>
                    <p className="text-[11px] text-theme-muted truncate">{ev.preview}</p>
                  </div>
                </div>
                <span className="text-[11px] text-theme-muted whitespace-nowrap">
                  {formatIstTime(ev.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
