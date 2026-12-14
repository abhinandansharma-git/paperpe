import React from 'react';
import type { IgChartKind, IgPostTemplate, IgSlide } from './content';

export interface CardPalette {
  bg: string;
  bgGradEnd: string;
  cardBg: string;
  elevatedBg: string;
  borderCol: string;
  ink: string;
  muted: string;
  accent: string;
  green: string;
  red: string;
  bannerBg: string;
  bannerInk: string;
  highlightBg: string;
  highlightInk: string;
  surfaceInk: string;
  surfaceMuted: string;
  isLight: boolean;
  scrimTop: string;
  scrimBottom: string;
  gridTileLayout: boolean;
  multiColorTiles: boolean;
}

const TILE_ACCENTS = [
  '#16A34A', // Emerald
  '#2563EB', // Royal Blue
  '#7C3AED', // Vivid Purple
  '#EA580C', // Warm Orange
  '#DC2626', // Crimson
  '#0D9488', // Teal
];

export function getCardPalette(theme: IgPostTemplate['theme']): CardPalette {
  switch (theme) {
    case 'sky-bull-grid':
      return {
        bg: '#DBEAFE',
        bgGradEnd: '#EFF6FF',
        cardBg: '#FFFFFF',
        elevatedBg: '#F0F9FF',
        borderCol: '#93C5FD',
        ink: '#0F172A',
        muted: '#334155',
        accent: '#059669',
        green: '#16A34A',
        red: '#DC2626',
        bannerBg: '#B91C1C',
        bannerInk: '#FEF08A',
        highlightBg: '#FDE047',
        highlightInk: '#0F172A',
        surfaceInk: '#0F172A',
        surfaceMuted: '#475569',
        isLight: true,
        scrimTop: 'linear-gradient(180deg, rgba(219,234,254,0.92) 0%, rgba(239,246,255,0.68) 60%, rgba(239,246,255,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(239,246,255,0.95) 0%, rgba(239,246,255,0.75) 60%, rgba(239,246,255,0) 100%)',
        gridTileLayout: true,
        multiColorTiles: false,
      };
    case 'bear-table-alert':
      return {
        bg: '#E2E8F0',
        bgGradEnd: '#F8FAFC',
        cardBg: '#FFFFFF',
        elevatedBg: '#F1F5F9',
        borderCol: '#CBD5E1',
        ink: '#0F172A',
        muted: '#334155',
        accent: '#B91C1C',
        green: '#16A34A',
        red: '#DC2626',
        bannerBg: '#991B1B',
        bannerInk: '#FFFFFF',
        highlightBg: '#FACC15',
        highlightInk: '#0F172A',
        surfaceInk: '#0F172A',
        surfaceMuted: '#475569',
        isLight: true,
        scrimTop: 'linear-gradient(180deg, rgba(241,245,249,0.95) 0%, rgba(241,245,249,0.72) 60%, rgba(241,245,249,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(248,250,252,0.95) 0%, rgba(248,250,252,0.78) 60%, rgba(248,250,252,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    case 'emerald-watchlist':
      return {
        bg: '#022C22',
        bgGradEnd: '#064E3B',
        cardBg: 'rgba(6, 56, 42, 0.94)',
        elevatedBg: 'rgba(6, 78, 59, 0.95)',
        borderCol: '#10B981',
        ink: '#FFFFFF',
        muted: '#A7F3D0',
        accent: '#CCFF00',
        green: '#4ADE80',
        red: '#FF6B4A',
        bannerBg: '#065F46',
        bannerInk: '#CCFF00',
        highlightBg: '#FACC15',
        highlightInk: '#052E16',
        surfaceInk: '#FFFFFF',
        surfaceMuted: '#D1FAE5',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(2,44,34,0.94) 0%, rgba(2,44,34,0.68) 60%, rgba(2,44,34,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(2,44,34,0.96) 0%, rgba(2,44,34,0.78) 60%, rgba(2,44,34,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    case 'chalk-slate-cards':
      return {
        bg: '#18181B',
        bgGradEnd: '#27272A',
        cardBg: '#FAF9F6',
        elevatedBg: '#F4F4F5',
        borderCol: '#D4D4D8',
        ink: '#FFFFFF',
        muted: '#E4E4E7',
        accent: '#22C55E',
        green: '#16A34A',
        red: '#DC2626',
        bannerBg: '#09090B',
        bannerInk: '#FFFFFF',
        highlightBg: '#FDE047',
        highlightInk: '#09090B',
        surfaceInk: '#09090B',
        surfaceMuted: '#3F3F46',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(24,24,27,0.94) 0%, rgba(24,24,27,0.88) 72%, rgba(24,24,27,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(24,24,27,0.92) 0%, rgba(24,24,27,0.68) 60%, rgba(24,24,27,0) 100%)',
        gridTileLayout: true,
        multiColorTiles: false,
      };
    case 'vibrant-color-tiles':
      return {
        bg: '#F8FAFC',
        bgGradEnd: '#ECFDF5',
        cardBg: '#FFFFFF',
        elevatedBg: '#F1F5F9',
        borderCol: '#CBD5E1',
        ink: '#0F172A',
        muted: '#475569',
        accent: '#16A34A',
        green: '#16A34A',
        red: '#DC2626',
        bannerBg: '#0F172A',
        bannerInk: '#FACC15',
        highlightBg: '#FACC15',
        highlightInk: '#0F172A',
        surfaceInk: '#0F172A',
        surfaceMuted: '#475569',
        isLight: true,
        scrimTop: 'linear-gradient(180deg, rgba(248,250,252,0.92) 0%, rgba(248,250,252,0.65) 60%, rgba(248,250,252,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(248,250,252,0.95) 0%, rgba(248,250,252,0.75) 60%, rgba(248,250,252,0) 100%)',
        gridTileLayout: true,
        multiColorTiles: true,
      };
    case 'neon-growth-coin':
      return {
        bg: '#050B06',
        bgGradEnd: '#0B160D',
        cardBg: 'rgba(10, 18, 12, 0.92)',
        elevatedBg: 'rgba(16, 28, 19, 0.94)',
        borderCol: '#22C55E',
        ink: '#FFFFFF',
        muted: '#D1FAE5',
        accent: '#4ADE80',
        green: '#4ADE80',
        red: '#FF5722',
        bannerBg: '#4ADE80',
        bannerInk: '#052E16',
        highlightBg: '#4ADE80',
        highlightInk: '#052E16',
        surfaceInk: '#FFFFFF',
        surfaceMuted: '#BBF7D0',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(5,11,6,0.95) 0%, rgba(5,11,6,0.70) 60%, rgba(5,11,6,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(5,11,6,0.96) 0%, rgba(5,11,6,0.78) 60%, rgba(5,11,6,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    case 'stone-rule':
      return {
        bg: '#F4F6F1',
        bgGradEnd: '#EBF0E5',
        cardBg: '#FFFFFF',
        elevatedBg: '#F9FAF7',
        borderCol: '#D8DFD1',
        ink: '#0D0F0D',
        muted: '#485046',
        accent: '#008F04',
        green: '#009E04',
        red: '#E03E00',
        bannerBg: '#0D0F0D',
        bannerInk: '#CCFF00',
        highlightBg: '#CCFF00',
        highlightInk: '#0D0F0D',
        surfaceInk: '#0D0F0D',
        surfaceMuted: '#485046',
        isLight: true,
        scrimTop: 'linear-gradient(180deg, rgba(244,246,241,0.96) 0%, rgba(244,246,241,0.72) 55%, rgba(244,246,241,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(244,246,241,0.98) 0%, rgba(244,246,241,0.82) 58%, rgba(244,246,241,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    case 'chart-stat':
      return {
        bg: '#090D16',
        bgGradEnd: '#0E1624',
        cardBg: '#111827',
        elevatedBg: '#162033',
        borderCol: '#243046',
        ink: '#F8FAFC',
        muted: '#A8B3C5',
        accent: '#CCFF00',
        green: '#00E676',
        red: '#FF5722',
        bannerBg: '#1E293B',
        bannerInk: '#CCFF00',
        highlightBg: '#CCFF00',
        highlightInk: '#090D16',
        surfaceInk: '#F8FAFC',
        surfaceMuted: '#A8B3C5',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(8,10,14,0.94) 0%, rgba(8,10,14,0.68) 55%, rgba(8,10,14,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 60%, rgba(8,10,14,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    case 'tool-spotlight':
      return {
        bg: '#07110C',
        bgGradEnd: '#0C1B13',
        cardBg: '#0F1E16',
        elevatedBg: '#14281E',
        borderCol: '#1F3A2C',
        ink: '#F5FAF6',
        muted: '#A6BEB0',
        accent: '#CCFF00',
        green: '#00E676',
        red: '#FF5722',
        bannerBg: '#008F04',
        bannerInk: '#FFFFFF',
        highlightBg: '#CCFF00',
        highlightInk: '#07110C',
        surfaceInk: '#F5FAF6',
        surfaceMuted: '#A6BEB0',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(8,10,14,0.94) 0%, rgba(8,10,14,0.68) 55%, rgba(8,10,14,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 60%, rgba(8,10,14,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
    default:
      return {
        bg: '#080A08',
        bgGradEnd: '#101410',
        cardBg: '#121612',
        elevatedBg: '#181D18',
        borderCol: '#252B25',
        ink: '#F7F8F5',
        muted: '#B2B9B0',
        accent: '#CCFF00',
        green: '#00E676',
        red: '#FF5722',
        bannerBg: '#181D18',
        bannerInk: '#CCFF00',
        highlightBg: '#CCFF00',
        highlightInk: '#080A08',
        surfaceInk: '#F7F8F5',
        surfaceMuted: '#B2B9B0',
        isLight: false,
        scrimTop: 'linear-gradient(180deg, rgba(8,10,14,0.94) 0%, rgba(8,10,14,0.68) 55%, rgba(8,10,14,0) 100%)',
        scrimBottom: 'linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 60%, rgba(8,10,14,0) 100%)',
        gridTileLayout: false,
        multiColorTiles: false,
      };
  }
}

interface CardRenderProps {
  template: IgPostTemplate;
  slide: IgSlide;
  slideIndex: number;
  logoDataUri: string;
  format?: 'feed' | 'story';
  backdropDataUri?: string | null;
}

function buildSeriesSvgPaths(points: number[]) {
  // Sample 6 evenly spaced milestone vertices so dense market data renders as a clean segmented zig-zag chart
  const sampled: number[] = [];
  const targetCount = 6;
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.min(points.length - 1, Math.round((i / (targetCount - 1)) * (points.length - 1)));
    sampled.push(points[idx]);
  }
  const startVal = sampled[0] || 1;
  const fdBenchmark = sampled.map((_, i) => startVal * Math.pow(1.065, (i / (targetCount - 1)) * 5));
  const combined = [...sampled, ...fdBenchmark];
  const min = Math.min(...combined);
  const max = Math.max(...combined);
  const span = Math.max(1e-6, max - min);

  const toCoords = (vals: number[]) =>
    vals.map((v, idx) => {
      const x = 86 + (idx / Math.max(1, vals.length - 1)) * (814 - 86);
      const y = 194 - ((v - min) / span) * (194 - 36);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

  const primaryDots = toCoords(sampled);
  const secondaryDots = toCoords(fdBenchmark);
  const primary = primaryDots.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  const secondary = secondaryDots.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  return { primary, secondary, primaryDots, secondaryDots };
}

function renderChartPlot(kind: IgChartKind, p: CardPalette, customSeries?: number[], chartTitle?: string) {
  const w = 852;
  const h = 236;
  const cyan = '#1CB0F6';
  const coral = '#FF3B6B';
  const axisCol = p.isLight ? '#CBD5E1' : 'rgba(255,255,255,0.28)';
  const labelCol = p.surfaceMuted;

  const configs: Record<
    IgChartKind,
    {
      primaryPts: Array<[number, number]>;
      secondaryPts?: Array<[number, number]>;
      primaryColor: string;
      secondaryColor: string;
      legendLeft: string;
      legendRight?: string;
      yLabel: string;
    }
  > = {
    'theta-decay': {
      primaryPts: [[86, 46], [230, 62], [375, 86], [520, 118], [665, 158], [814, 196]],
      secondaryPts: [[86, 154], [230, 134], [375, 116], [520, 92], [665, 74], [814, 52]],
      primaryColor: coral,
      secondaryColor: cyan,
      legendLeft: 'Weekly Option Time Decay',
      legendRight: 'Hedged Spread Retention',
      yLabel: 'Value',
    },
    'sip-growth': {
      primaryPts: [[86, 194], [230, 160], [375, 138], [520, 94], [665, 76], [814, 34]],
      secondaryPts: [[86, 194], [230, 176], [375, 162], [520, 140], [665, 128], [814, 108]],
      primaryColor: cyan,
      secondaryColor: coral,
      legendLeft: '10% Step-Up SIP (₹1.30 Cr)',
      legendRight: 'Flat SIP (₹75.7L)',
      yLabel: 'Corpus',
    },
    'equity-curve': {
      primaryPts: [[86, 188], [230, 140], [375, 152], [520, 96], [665, 74], [814, 36]],
      secondaryPts: [[86, 188], [230, 156], [375, 178], [520, 146], [665, 174], [814, 160]],
      primaryColor: cyan,
      secondaryColor: coral,
      legendLeft: 'Disciplined Rule Edge',
      legendRight: 'Overtrading Drift',
      yLabel: 'Capital',
    },
    'payoff-spread': {
      primaryPts: [[86, 174], [230, 174], [375, 132], [520, 88], [665, 48], [814, 48]],
      secondaryPts: [[86, 196], [230, 168], [375, 140], [520, 112], [665, 84], [814, 56]],
      primaryColor: cyan,
      secondaryColor: coral,
      legendLeft: 'Bull Call Spread',
      legendRight: 'Unhedged Tail Risk',
      yLabel: 'Payoff',
    },
    'vix-bell': {
      primaryPts: [[86, 190], [230, 132], [375, 48], [520, 48], [665, 132], [814, 190]],
      secondaryPts: [[86, 182], [230, 166], [375, 150], [520, 150], [665, 166], [814, 182]],
      primaryColor: cyan,
      secondaryColor: coral,
      legendLeft: '1-SD VIX Expected Band',
      legendRight: 'Far-OTM Trap Zone',
      yLabel: 'Odds',
    },
    'cagr-curve': {
      primaryPts: [[86, 194], [230, 154], [375, 168], [520, 106], [665, 122], [814, 38]],
      secondaryPts: [[86, 194], [230, 176], [375, 162], [520, 148], [665, 134], [814, 118]],
      primaryColor: cyan,
      secondaryColor: coral,
      legendLeft: 'NIFTY 50 Equity Growth',
      legendRight: 'Bank FD Benchmark (6.5%)',
      yLabel: 'Growth',
    },
  };

  const c = configs[kind];
  const dynamicSeries =
    customSeries && customSeries.length >= 6 ? buildSeriesSvgPaths(customSeries) : null;

  const primaryPath = dynamicSeries
    ? dynamicSeries.primary
    : c.primaryPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const secondaryPath = dynamicSeries
    ? dynamicSeries.secondary
    : c.secondaryPts
      ? c.secondaryPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
      : undefined;

  const primaryDots = dynamicSeries
    ? dynamicSeries.primaryDots.map((pt) => ({ ...pt, color: cyan }))
    : c.primaryPts.map(([x, y]) => ({ x, y, color: c.primaryColor }));
  const secondaryDots = dynamicSeries
    ? dynamicSeries.secondaryDots.map((pt) => ({ ...pt, color: coral }))
    : c.secondaryPts
      ? c.secondaryPts.map(([x, y]) => ({ x, y, color: c.secondaryColor }))
      : [];

  const legendLeft = dynamicSeries ? 'NIFTY 50 Actual (5Y)' : c.legendLeft;
  const legendRight = dynamicSeries ? 'Bank FD Benchmark (6.5%)' : c.legendRight;
  const pColor = dynamicSeries ? cyan : c.primaryColor;
  const sColor = dynamicSeries ? coral : c.secondaryColor;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {/* Clean subtle guides */}
        <line x1="74" y1="64" x2="824" y2="64" stroke={axisCol} strokeWidth="1.5" strokeDasharray="6 8" opacity="0.45" />
        <line x1="74" y1="134" x2="824" y2="134" stroke={axisCol} strokeWidth="1.5" strokeDasharray="6 8" opacity="0.45" />

        {/* Secondary chunky segmented polyline + big vertex circles */}
        {secondaryPath ? (
          <path
            d={secondaryPath}
            fill="none"
            stroke={sColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {secondaryDots.map((d, idx) => (
          <circle key={`s-${idx}`} cx={d.x} cy={d.y} r="13" fill={d.color} />
        ))}

        {/* Primary chunky segmented polyline + big vertex circles */}
        <path
          d={primaryPath}
          fill="none"
          stroke={pColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {primaryDots.map((d, idx) => (
          <circle key={`p-${idx}`} cx={d.x} cy={d.y} r="13" fill={d.color} />
        ))}

        {/* Rounded L-shaped X & Y Axes matching clean chart template */}
        <path
          d="M 68 22 L 68 214 L 828 214"
          fill="none"
          stroke={axisCol}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `1px solid ${p.borderCol}`,
          paddingTop: '10px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '7px', backgroundColor: pColor }} />
            <span style={{ color: p.surfaceInk, fontSize: '16px', fontWeight: 700 }}>{legendLeft}</span>
          </div>
          {legendRight ? (
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '7px',
                  backgroundColor: sColor || labelCol,
                }}
              />
              <span style={{ color: labelCol, fontSize: '16px', fontWeight: 600 }}>{legendRight}</span>
            </div>
          ) : null}
        </div>
        {chartTitle ? (
          <span style={{ color: labelCol, fontSize: '13px', fontWeight: 700 }}>
            Y: {c.yLabel} · X: Time
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function InstagramCardElement({
  template,
  slide,
  slideIndex,
  logoDataUri,
  format = 'feed',
  backdropDataUri,
}: CardRenderProps): React.ReactElement {
  const p = getCardPalette(template.theme);
  const totalSlides = template.slides.length;
  const isStory = format === 'story';
  const canvasHeight = isStory ? 1920 : 1350;
  const rightFooter = isStory
    ? 'Follow @paperpe.in →'
    : totalSlides > 1 && slideIndex < totalSlides - 1
      ? 'Swipe for Rule →'
      : 'Save & Share · @paperpe.in';

  const hasStockBarLogos = Boolean(slide.bars?.some((b) => Boolean(b.iconDataUri)));
  const hasDenseVisual = Boolean(
    slide.kpis?.length && (slide.chartSvg || slide.steps?.length || slide.comparison || slide.bars?.length)
  );
  const headlineSize = hasDenseVisual ? '42px' : '48px';
  const bodySize = hasDenseVisual ? '23px' : '26px';

  return (
    <div
      style={{
        width: '1080px',
        height: `${canvasHeight}px`,
        backgroundColor: p.bg,
        backgroundImage: `linear-gradient(155deg, ${p.bg} 0%, ${p.bgGradEnd} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        fontFamily: 'Geist',
        overflow: 'hidden',
      }}
    >
      {/* Backdrop illustration */}
      {backdropDataUri ? (
        <img
          src={backdropDataUri}
          width={1080}
          height={1350}
          alt=""
          style={{
            position: 'absolute',
            top: isStory ? '285px' : '0px',
            left: '0px',
            width: '1080px',
            height: '1350px',
            opacity: p.isLight ? 0.94 : 0.9,
          }}
        />
      ) : null}

      {backdropDataUri ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '1080px',
            height: isStory ? '620px' : '460px',
            backgroundImage: p.scrimTop,
          }}
        />
      ) : null}

      {backdropDataUri ? (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '1080px',
            height: isStory ? '960px' : '640px',
            backgroundImage: p.scrimBottom,
          }}
        />
      ) : null}

      {/* Safe Container */}
      <div
        style={{
          width: '940px',
          height: isStory ? '1580px' : '1240px',
          marginTop: isStory ? '160px' : '54px',
          marginLeft: '70px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        {/* Big High-Contrast Brand Bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '18px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '92px',
                height: '92px',
                borderRadius: '22px',
                backgroundColor: '#FFFFFF',
                border: `3px solid ${p.bannerBg}`,
                padding: '8px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
              }}
            >
              <img src={logoDataUri} width={72} height={72} alt="PaperPe" style={{ width: '72px', height: '72px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ color: p.ink, fontSize: '36px', fontWeight: 700, lineHeight: 1.05 }}>
                PaperPe
              </span>
              <span style={{ color: p.muted, fontSize: '18px', fontWeight: 700, letterSpacing: '0.4px' }}>
                @paperpe.in · Free Trading Desk
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '12px 24px',
              borderRadius: '9999px',
              backgroundColor: p.bannerBg,
              border: `2px solid ${p.borderCol}`,
              color: p.bannerInk,
              fontFamily: 'GeistMono',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            {totalSlides > 1 ? `SLIDE ${slideIndex + 1} / ${totalSlides}` : 'paperpe.in'}
          </div>
        </div>

        {/* Main Infographic Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            justifyContent: 'space-between',
            paddingTop: '14px',
            paddingBottom: '10px',
            gap: '14px',
          }}
        >
          {/* Ribbon Kicker + Highlighted Headline Banner */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 18px',
                  borderRadius: '10px',
                  backgroundColor: p.highlightBg,
                  color: p.highlightInk,
                  fontSize: '16px',
                  fontWeight: 700,
                  letterSpacing: '1.8px',
                }}
              >
                {slide.kicker}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '16px',
                padding: slide.headlineIconDataUri ? '12px 22px' : '16px 24px',
                borderRadius: '20px',
                backgroundColor: p.bannerBg,
                border: `2px solid ${p.borderCol}`,
                color: p.bannerInk,
              }}
            >
              {slide.headlineIconDataUri ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '84px',
                    height: '84px',
                    borderRadius: '18px',
                    backgroundColor: '#FFFFFF',
                    border: `3px solid ${p.highlightBg}`,
                    padding: '6px',
                    flexShrink: 0,
                    boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
                  }}
                >
                  <img
                    src={slide.headlineIconDataUri}
                    width={70}
                    height={70}
                    alt=""
                    style={{ width: '70px', height: '70px', objectFit: 'contain' }}
                  />
                </div>
              ) : null}
              <div
                style={{
                  display: 'flex',
                  flex: 1,
                  minWidth: 0,
                  fontSize: slide.headlineIconDataUri && slide.headline.length > 42 ? '38px' : headlineSize,
                  fontWeight: 700,
                  lineHeight: 1.12,
                  letterSpacing: '-1px',
                }}
              >
                {slide.headline}
              </div>
            </div>

            <div
              style={{
                color: p.muted,
                fontSize: bodySize,
                fontWeight: 600,
                lineHeight: 1.36,
              }}
            >
              {slide.body}
            </div>
          </div>

          {/* Lower Showcase Zone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* KPI Strip with Bigger Circular Company Logos */}
            {slide.kpis && slide.kpis.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'row', gap: '14px' }}>
                {slide.kpis.map((kpi, idx) => {
                  const col = kpi.tone === 'green' ? p.green : kpi.tone === 'red' ? p.red : p.accent;
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '16px 18px',
                        borderRadius: '20px',
                        backgroundColor: p.cardBg,
                        border: `2px solid ${p.borderCol}`,
                        borderTop: `5px solid ${col}`,
                      }}
                    >
                      {kpi.iconDataUri ? (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '76px',
                            height: '76px',
                            borderRadius: '18px',
                            backgroundColor: '#FFFFFF',
                            border: `2px solid ${p.borderCol}`,
                            padding: '6px',
                            flexShrink: 0,
                          }}
                        >
                          <img src={kpi.iconDataUri} width={64} height={64} alt={kpi.symbol || ''} style={{ width: '64px', height: '64px', objectFit: 'contain' }} />
                        </div>
                      ) : null}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ color: p.surfaceMuted, fontSize: '12px', fontWeight: 700, letterSpacing: '1.2px' }}>
                          {kpi.label}
                        </span>
                        <span style={{ color: col, fontFamily: 'GeistMono', fontSize: '24px', fontWeight: 700 }}>
                          {kpi.value}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {/* SVG Infographic Curve Card */}
            {slide.chartSvg ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  padding: '22px 26px',
                  borderRadius: '24px',
                  backgroundColor: p.cardBg,
                  border: `2px solid ${p.borderCol}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: p.surfaceInk, fontSize: '17px', fontWeight: 700, letterSpacing: '1.2px' }}>
                    {slide.chartSvg.title}
                  </span>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      backgroundColor: p.highlightBg,
                      color: p.highlightInk,
                      fontFamily: 'GeistMono',
                      fontSize: '14px',
                      fontWeight: 700,
                    }}
                  >
                    {slide.chartSvg.badge}
                  </span>
                </div>
                {renderChartPlot(slide.chartSvg.kind, p, slide.chartSvg.customSeries, slide.chartSvg.title)}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    color: p.surfaceMuted,
                    fontFamily: 'GeistMono',
                    fontSize: '15px',
                    fontWeight: 600,
                  }}
                >
                  <span>{slide.chartSvg.xStart}</span>
                  <span>{slide.chartSvg.xMid}</span>
                  <span>{slide.chartSvg.xEnd}</span>
                </div>
              </div>
            ) : null}

            {/* Side-by-Side Comparison */}
            {slide.comparison ? (
              <div style={{ display: 'flex', flexDirection: 'row', gap: '18px' }}>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    padding: '24px',
                    borderRadius: '24px',
                    backgroundColor: p.cardBg,
                    border: `3px solid ${p.red}`,
                  }}
                >
                  <span style={{ color: p.red, fontSize: '17px', fontWeight: 700, letterSpacing: '1.2px' }}>
                    ✕ {slide.comparison.leftTitle}
                  </span>
                  {slide.comparison.leftItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
                      <span style={{ color: p.red, fontSize: '20px', fontWeight: 700 }}>•</span>
                      <span style={{ color: p.surfaceMuted, fontSize: '21px', lineHeight: 1.35 }}>{item}</span>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    padding: '24px',
                    borderRadius: '24px',
                    backgroundColor: p.elevatedBg,
                    border: `3px solid ${p.green}`,
                  }}
                >
                  <span style={{ color: p.green, fontSize: '17px', fontWeight: 700, letterSpacing: '1.2px' }}>
                    ✓ {slide.comparison.rightTitle}
                  </span>
                  {slide.comparison.rightItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
                      <span style={{ color: p.green, fontSize: '20px', fontWeight: 700 }}>•</span>
                      <span style={{ color: p.surfaceInk, fontSize: '21px', fontWeight: 600, lineHeight: 1.35 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Numbered Step-Flow Diagram */}
            {slide.steps && slide.steps.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {slide.steps.map((step, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: '18px',
                      padding: '20px 24px',
                      borderRadius: '22px',
                      backgroundColor: p.cardBg,
                      border: `2px solid ${p.borderCol}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        backgroundColor: p.bannerBg,
                        color: p.bannerInk,
                        fontFamily: 'GeistMono',
                        fontSize: '22px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {step.num}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1 }}>
                      <span style={{ color: p.surfaceInk, fontSize: '23px', fontWeight: 700 }}>{step.title}</span>
                      <span style={{ color: p.surfaceMuted, fontSize: '19px', fontWeight: 400 }}>{step.detail}</span>
                    </div>
                    <span style={{ color: p.accent, fontSize: '24px', fontWeight: 700 }}>→</span>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Stock Grid Cards OR Big Logo Row Table (Templates 1, 2, 3, 5, 6) */}
            {!slide.chartSvg && slide.bars && slide.bars.length > 0 ? (
              p.gridTileLayout && hasStockBarLogos ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%' }}>
                  {[slide.bars.slice(0, 2), slide.bars.slice(2, 4)].map((rowBars, rowIdx) =>
                    rowBars.length > 0 ? (
                      <div key={rowIdx} style={{ display: 'flex', flexDirection: 'row', gap: '16px', width: '100%' }}>
                        {rowBars.map((b, colIdx) => {
                          const idx = rowIdx * 2 + colIdx;
                          const isNeg = b.tone === 'red' || b.value.trim().startsWith('-');
                          const pillColor = p.multiColorTiles
                            ? isNeg
                              ? idx % 2 === 0
                                ? '#DC2626'
                                : '#EA580C'
                              : ['#16A34A', '#2563EB', '#7C3AED', '#0D9488'][idx % 4]
                            : isNeg
                              ? p.red
                              : p.green;
                          return (
                            <div
                              key={`${b.label}-${idx}`}
                              style={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                padding: '16px 16px 14px 16px',
                                borderRadius: '22px',
                                backgroundColor: '#FFFFFF',
                                border: `2.5px solid ${p.borderCol}`,
                                boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                              }}
                            >
                              {b.iconDataUri ? (
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '22px',
                                    backgroundColor: '#FFFFFF',
                                    border: '2px solid #E2E8F0',
                                    padding: '8px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                                  }}
                                >
                                  <img
                                    src={b.iconDataUri}
                                    width={102}
                                    height={102}
                                    alt={b.symbol || ''}
                                    style={{ width: '102px', height: '102px', objectFit: 'contain' }}
                                  />
                                </div>
                              ) : null}
                              <span style={{ color: '#0F172A', fontSize: '21px', fontWeight: 700, textAlign: 'center' }}>
                                {b.label}
                              </span>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: '100%',
                                  padding: '9px 14px',
                                  borderRadius: '14px',
                                  backgroundColor: pillColor,
                                  color: '#FFFFFF',
                                  fontFamily: 'GeistMono',
                                  fontSize: '25px',
                                  fontWeight: 700,
                                }}
                              >
                                {b.value}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null
                  )}
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    padding: '14px 20px',
                    borderRadius: '26px',
                    backgroundColor: p.cardBg,
                    border: `2.5px solid ${p.borderCol}`,
                  }}
                >
                  {slide.bars.map((b, idx) => {
                    const isNegVal = /-[₹\d]/.test(b.value);
                    const pillCol = isNegVal ? p.red : b.tone === 'green' ? p.green : b.tone === 'red' ? p.red : p.accent;
                    const pct = Math.max(8, Math.min(100, b.pct));
                    return (
                      <div
                        key={`${b.label}-${idx}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '14px',
                          padding: '9px 14px',
                          borderRadius: '18px',
                          backgroundColor: p.elevatedBg,
                          border: `1.5px solid ${p.borderCol}`,
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px', flex: 1 }}>
                          {b.iconDataUri ? (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '98px',
                                height: '98px',
                                borderRadius: '9999px',
                                backgroundColor: '#FFFFFF',
                                border: `2.5px solid ${p.borderCol}`,
                                padding: '7px',
                                flexShrink: 0,
                                boxShadow: '0 6px 16px rgba(0,0,0,0.14)',
                              }}
                            >
                              <img src={b.iconDataUri} width={82} height={82} alt={b.symbol || ''} style={{ width: '82px', height: '82px', objectFit: 'contain' }} />
                            </div>
                          ) : null}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                            <span style={{ color: p.surfaceInk, fontSize: '23px', fontWeight: 700 }}>{b.label}</span>
                            <div
                              style={{
                                display: 'flex',
                                width: '100%',
                                height: '10px',
                                borderRadius: '6px',
                                backgroundColor: p.isLight ? '#E2E8F0' : 'rgba(255,255,255,0.12)',
                                overflow: 'hidden',
                              }}
                            >
                              <div style={{ width: `${pct}%`, height: '10px', borderRadius: '6px', backgroundColor: pillCol }} />
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '10px 18px',
                            borderRadius: '14px',
                            backgroundColor: pillCol,
                            color: p.isLight ? '#FFFFFF' : '#052E16',
                            fontFamily: 'GeistMono',
                            fontSize: '23px',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {b.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : null}

            {/* Hero Stat / Tool Callout Card */}
            {!slide.chartSvg && !slide.comparison && !slide.steps && !slide.bars && slide.statValue ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '20px',
                  padding: '32px 36px',
                  borderRadius: '26px',
                  backgroundColor: p.cardBg,
                  border: `2.5px solid ${p.borderCol}`,
                  borderLeft: `8px solid ${p.bannerBg}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                  <span style={{ color: p.surfaceMuted, fontSize: '15px', fontWeight: 700, letterSpacing: '2px' }}>
                    {slide.statLabel || ''}
                  </span>
                  <span
                    style={{
                      color: p.accent,
                      fontFamily: 'GeistMono',
                      fontSize: '46px',
                      fontWeight: 700,
                      lineHeight: 1.12,
                    }}
                  >
                    {slide.statValue}
                  </span>
                  <span style={{ color: p.surfaceMuted, fontSize: '21px', fontWeight: 500 }}>
                    {slide.statSub || ''}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '68px',
                    height: '68px',
                    borderRadius: '18px',
                    backgroundColor: p.bannerBg,
                    color: p.bannerInk,
                    flexShrink: 0,
                  }}
                >
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke={p.bannerInk} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="8 7 17 7 17 16" />
                  </svg>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {isStory ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '22px 28px',
              borderRadius: '20px',
              backgroundColor: p.cardBg,
              border: `2.5px solid ${p.accent}`,
              marginBottom: '20px',
            }}
          >
            <span style={{ color: p.accent, fontFamily: 'GeistMono', fontSize: '25px', fontWeight: 700 }}>
              https://paperpe.in
            </span>
            <span style={{ color: p.surfaceInk, fontSize: '20px', fontWeight: 700 }}>Try Free · Link in Bio ↑</span>
          </div>
        ) : null}

        {/* Viral Highlighter Footer Strip */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            padding: '14px 20px',
            borderRadius: '18px',
            backgroundColor: p.cardBg,
            border: `2px solid ${p.borderCol}`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                border: `1.5px solid ${p.borderCol}`,
                padding: '4px',
              }}
            >
              <img src={logoDataUri} width={34} height={34} alt="PaperPe" style={{ width: '34px', height: '34px' }} />
            </div>
            <span style={{ color: p.surfaceInk, fontSize: '19px', fontWeight: 600 }}>
              {slide.footerNote || 'Follow @paperpe.in for daily setups'}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '8px 16px',
              borderRadius: '12px',
              backgroundColor: p.highlightBg,
              color: p.highlightInk,
              fontSize: '19px',
              fontWeight: 700,
            }}
          >
            {rightFooter}
          </div>
        </div>
      </div>
    </div>
  );
}
