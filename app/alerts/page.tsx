'use client';

import { useState } from 'react';
import { Bell, Plus, Trash2, TrendingUp, TrendingDown, Check, X, Volume2 } from 'lucide-react';

const existingAlerts = [
  { id: 1, symbol: 'NIFTY', condition: 'above', price: 22500, current: 22340, status: 'active' },
  { id: 2, symbol: 'RELIANCE', condition: 'below', price: 2800, current: 2890, status: 'active' },
  { id: 3, symbol: 'BANKNIFTY', condition: 'above', price: 48000, current: 47650, status: 'active' },
  { id: 4, symbol: 'TATAMOTORS', condition: 'above', price: 950, current: 978, status: 'triggered', triggeredAt: '10:45 AM' },
  { id: 5, symbol: 'HDFCBANK', condition: 'below', price: 1600, current: 1623, status: 'active' },
];

const popularAlerts = [
  { symbol: 'NIFTY', level: 24500, reason: 'Key round resistance' },
  { symbol: 'BANKNIFTY', level: 52500, reason: 'Psychological pivot' },
  { symbol: 'GOLDM', level: 79000, reason: 'Breakout watch' },
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(existingAlerts);
  const [showCreate, setShowCreate] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [newCondition, setNewCondition] = useState('above');
  const [newPrice, setNewPrice] = useState('');

  const addAlert = () => {
    if (!newSymbol.trim() || !newPrice) return;
    setAlerts([
      ...alerts,
      {
        id: Date.now(),
        symbol: newSymbol.trim().toUpperCase(),
        condition: newCondition,
        price: parseFloat(newPrice),
        current: parseFloat(newPrice),
        status: 'active',
      },
    ]);
    setShowCreate(false);
    setNewSymbol('');
    setNewPrice('');
  };

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-4xl flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="rh-kicker">Level Triggers</p>
            <h1 className="rh-serif mt-2 text-4xl font-normal">Price Alerts</h1>
            <p className="mt-1 text-sm text-theme-muted">
              Monitor NIFTY, MCX, and NSE equity levels without staring at screens all day.
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="rh-pill-dark">
            <Plus className="h-4 w-4" /> Create Alert
          </button>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {showCreate && (
          <div className="rh-surface-panel mb-8 p-6">
            <h2 className="mb-4 text-base font-semibold">New Price Alert</h2>
            <div className="grid gap-3 md:grid-cols-4">
              <input
                type="text"
                placeholder="Symbol (e.g. NIFTY)"
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                className="rh-input"
              />
              <select value={newCondition} onChange={(e) => setNewCondition(e.target.value)} className="rh-input">
                <option value="above">Price Above</option>
                <option value="below">Price Below</option>
              </select>
              <input
                type="number"
                placeholder="Target Price"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="rh-input rh-mono"
              />
              <div className="flex gap-2">
                <button onClick={addAlert} className="rh-pill-dark flex-1 text-xs">
                  Save
                </button>
                <button
                  onClick={() => setShowCreate(false)}
                  className="rounded-full border border-theme-border px-3 text-theme-muted hover:text-theme-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="rh-surface-panel mb-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-theme-border px-6 py-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <Bell className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Your Alerts ({alerts.length})
            </h2>
            <span className="flex items-center gap-1.5 text-xs text-theme-muted">
              <Volume2 className="h-3.5 w-3.5" /> Sound enabled
            </span>
          </div>
          <div className="divide-y divide-theme-border">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between px-6 py-4 ${
                  alert.status === 'triggered' ? 'bg-[#00C805]/[0.06]' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      alert.condition === 'above'
                        ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                        : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                    }`}
                  >
                    {alert.condition === 'above' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="font-semibold">{alert.symbol}</p>
                    <p className="rh-mono text-xs text-theme-muted">
                      {alert.condition === 'above' ? 'Above' : 'Below'} ₹{alert.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  {alert.status === 'triggered' ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-[#00C805]/15 px-3 py-1 text-xs font-semibold text-[#009E04] dark:text-[#00C805]">
                      <Check className="h-3.5 w-3.5" /> Triggered {alert.triggeredAt}
                    </span>
                  ) : (
                    <div className="text-right">
                      <p className="rh-mono font-semibold">₹{alert.current.toLocaleString('en-IN')}</p>
                      <p className="text-[11px] text-theme-muted">Reference</p>
                    </div>
                  )}
                  <button
                    onClick={() => setAlerts(alerts.filter((a) => a.id !== alert.id))}
                    className="rounded-full p-2 text-theme-muted transition-colors hover:bg-[#FF5000]/10 hover:text-[#e04400] dark:hover:text-[#FF5000]"
                    aria-label="Delete alert"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rh-surface-panel p-6">
          <h2 className="mb-4 font-semibold">Popular Key Levels</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {popularAlerts.map((alert) => (
              <button
                key={alert.symbol}
                onClick={() => {
                  setNewSymbol(alert.symbol);
                  setNewPrice(String(alert.level));
                  setShowCreate(true);
                }}
                className="rounded-2xl border border-theme-border bg-theme-soft p-4 text-left transition-all hover:border-theme-ink"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{alert.symbol}</span>
                  <Plus className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                </div>
                <p className="rh-mono mt-2 text-lg font-semibold text-[#009E04] dark:text-[#00C805]">
                  ₹{alert.level.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-theme-muted">{alert.reason}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
