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
  isLight: boolean;
}

export function getCardPalette(theme: IgPostTemplate['theme']): CardPalette {
  const isLight = theme === 'stone-rule';
  if (isLight) {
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
      isLight: true,
    };
  }
  if (theme === 'chart-stat') {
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
      isLight: false,
    };
  }
  if (theme === 'tool-spotlight') {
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
      isLight: false,
    };
  }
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
    isLight: false,
  };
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
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1e-6, max - min);
  const coords = points.map((v, idx) => {
    const x = 24 + (idx / Math.max(1, points.length - 1)) * (832 - 24);
    const y = 186 - ((v - min) / span) * (186 - 26);
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });
  const primary = coords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  const last = coords[coords.length - 1];
  const area = `${primary} L ${last.x} 200 L 24 200 Z`;
  return { primary, area, endDot: last };
}

function renderChartPlot(kind: IgChartKind, p: CardPalette, customSeries?: number[]) {
  const w = 852;
  const h = 210;

  // Curve definitions crafted per financial concept
  const configs: Record<
    IgChartKind,
    {
      primary: string;
      area: string;
      secondary?: string;
      primaryColor: string;
      secondaryColor?: string;
      dots: Array<{ x: number; y: number; color: string }>;
      legendLeft: string;
      legendRight?: string;
    }
  > = {
    'theta-decay': {
      primary: 'M 24 42 C 260 52, 540 86, 680 128 C 760 152, 810 176, 832 192',
      area: 'M 24 42 C 260 52, 540 86, 680 128 C 760 152, 810 176, 832 192 L 832 200 L 24 200 Z',
      primaryColor: p.red,
      dots: [
        { x: 24, y: 42, color: p.green },
        { x: 540, y: 92, color: p.accent },
        { x: 832, y: 192, color: p.red },
      ],
      legendLeft: 'OTM Option Time Value',
      legendRight: 'Exponential bleed last 48h',
    },
    'sip-growth': {
      primary: 'M 24 188 C 280 170, 560 112, 832 24',
      area: 'M 24 188 C 280 170, 560 112, 832 24 L 832 200 L 24 200 Z',
      secondary: 'M 24 188 C 280 178, 560 148, 832 104',
      primaryColor: p.green,
      secondaryColor: p.muted,
      dots: [
        { x: 832, y: 24, color: p.green },
        { x: 832, y: 104, color: p.muted },
      ],
      legendLeft: '10% Step-Up SIP (₹1.30 Cr)',
      legendRight: 'Flat SIP (₹75.7L)',
    },
    'equity-curve': {
      primary: 'M 24 176 C 180 156, 300 126, 430 108 C 560 90, 690 52, 832 28',
      area: 'M 24 176 C 180 156, 300 126, 430 108 C 560 90, 690 52, 832 28 L 832 200 L 24 200 Z',
      secondary: 'M 24 176 C 180 142, 320 110, 440 126 C 580 144, 710 162, 832 178',
      primaryColor: p.green,
      secondaryColor: p.red,
      dots: [
        { x: 832, y: 28, color: p.green },
        { x: 832, y: 178, color: p.red },
      ],
      legendLeft: 'Disciplined 9:30–11:30 AM Edge',
      legendRight: 'Midday Overtrading',
    },
    'payoff-spread': {
      primary: 'M 24 166 L 280 166 L 560 44 L 832 44',
      area: 'M 24 166 L 280 166 L 560 44 L 832 44 L 832 200 L 24 200 Z',
      primaryColor: p.accent,
      dots: [
        { x: 280, y: 166, color: p.red },
        { x: 420, y: 105, color: p.ink },
        { x: 560, y: 44, color: p.green },
      ],
      legendLeft: 'Defined Risk Floor',
      legendRight: 'Capped Max Profit Zone',
    },
    'vix-bell': {
      primary: 'M 24 188 C 180 186, 290 42, 426 32 C 562 42, 672 186, 832 188',
      area: 'M 24 188 C 180 186, 290 42, 426 32 C 562 42, 672 186, 832 188 L 832 200 L 24 200 Z',
      primaryColor: p.accent,
      dots: [
        { x: 250, y: 108, color: p.red },
        { x: 426, y: 32, color: p.green },
        { x: 602, y: 108, color: p.red },
      ],
      legendLeft: '68% 1-SD Range Window',
      legendRight: 'Tail Outliers',
    },
    'cagr-curve': {
      primary: 'M 24 188 C 240 168, 540 100, 832 26',
      area: 'M 24 188 C 240 168, 540 100, 832 26 L 832 200 L 24 200 Z',
      secondary: 'M 24 188 L 832 118',
      primaryColor: p.green,
      secondaryColor: p.red,
      dots: [
        { x: 832, y: 26, color: p.green },
        { x: 832, y: 118, color: p.red },
      ],
      legendLeft: '26% CAGR (3Y Double)',
      legendRight: '9% CAGR (8Y Double)',
    },
  };

  const c = configs[kind];
  const dynamicSeries =
    customSeries && customSeries.length >= 6 ? buildSeriesSvgPaths(customSeries) : null;
  const primaryPath = dynamicSeries ? dynamicSeries.primary : c.primary;
  const areaPath = dynamicSeries ? dynamicSeries.area : c.area;
  const dots = dynamicSeries
    ? [{ x: 24, y: buildSeriesSvgPaths(customSeries!).endDot ? Number((186 - ((customSeries![0] - Math.min(...customSeries!)) / Math.max(1e-6, Math.max(...customSeries!) - Math.min(...customSeries!))) * 160).toFixed(1)) : 186, color: p.accent }, { x: dynamicSeries.endDot.x, y: dynamicSeries.endDot.y, color: p.green }]
    : c.dots;
  const legendLeft = dynamicSeries ? 'NIFTY 50 Historic Trend' : c.legendLeft;
  const legendRight = dynamicSeries ? undefined : c.legendRight;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id={`grad-${kind}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.primaryColor} stopOpacity="0.30" />
            <stop offset="100%" stopColor={c.primaryColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Subtle horizontal chart gridlines */}
        <line x1="20" y1="44" x2={w - 20} y2="44" stroke={p.borderCol} strokeWidth="1.5" strokeDasharray="6 6" />
        <line x1="20" y1="104" x2={w - 20} y2="104" stroke={p.borderCol} strokeWidth="1.5" strokeDasharray="6 6" />
        <line x1="20" y1="164" x2={w - 20} y2="164" stroke={p.borderCol} strokeWidth="1.5" strokeDasharray="6 6" />

        <path d={areaPath} fill={`url(#grad-${kind})`} />
        {!dynamicSeries && c.secondary ? (
          <path
            d={c.secondary}
            fill="none"
            stroke={c.secondaryColor || p.muted}
            strokeWidth="4"
            strokeDasharray="10 8"
            strokeLinecap="round"
          />
        ) : null}
        <path
          d={primaryPath}
          fill="none"
          stroke={c.primaryColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {dots.map((d, idx) => (
          <circle
            key={idx}
            cx={d.x}
            cy={d.y}
            r="9"
            fill={d.color}
            stroke={p.cardBg}
            strokeWidth="4"
          />
        ))}
      </svg>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `1px solid ${p.borderCol}`,
          paddingTop: '12px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '18px' }}>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '6px', backgroundColor: c.primaryColor }} />
            <span style={{ color: p.ink, fontSize: '16px', fontWeight: 600 }}>{legendLeft}</span>
          </div>
          {legendRight ? (
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '6px',
                  backgroundColor: c.secondaryColor || p.muted,
                }}
              />
              <span style={{ color: p.muted, fontSize: '16px', fontWeight: 400 }}>{legendRight}</span>
            </div>
          ) : null}
        </div>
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
    ? 'New Post · Follow @paperpe.in'
    : totalSlides > 1 && slideIndex < totalSlides - 1
      ? 'Swipe →'
      : 'Follow @paperpe.in';

  const hasDenseVisual = Boolean(
    slide.kpis?.length && (slide.chartSvg || slide.steps?.length || slide.comparison || slide.bars?.length)
  );
  const headlineSize = hasDenseVisual ? '46px' : '52px';
  const bodySize = hasDenseVisual ? '25px' : '28px';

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
      {/* Optional Nano Banana visual backdrop + top/bottom readability scrims */}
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
            opacity: p.isLight ? 0.94 : 0.92,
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
            height: isStory ? '620px' : '440px',
            backgroundImage: p.isLight
              ? 'linear-gradient(180deg, rgba(244,246,241,0.96) 0%, rgba(244,246,241,0.72) 55%, rgba(244,246,241,0) 100%)'
              : 'linear-gradient(180deg, rgba(8,10,14,0.94) 0%, rgba(8,10,14,0.68) 55%, rgba(8,10,14,0) 100%)',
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
            backgroundImage: p.isLight
              ? 'linear-gradient(0deg, rgba(244,246,241,0.98) 0%, rgba(244,246,241,0.82) 58%, rgba(244,246,241,0) 100%)'
              : 'linear-gradient(0deg, rgba(8,10,14,0.96) 0%, rgba(8,10,14,0.78) 60%, rgba(8,10,14,0) 100%)',
          }}
        />
      ) : null}

      {/* Architectural coordinate grid overlay */}
      <svg
        width="1080"
        height={canvasHeight}
        viewBox={`0 0 1080 ${canvasHeight}`}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          opacity: backdropDataUri ? 0.08 : p.isLight ? 0.35 : 0.22,
        }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={(i + 1) * 100}
            y1="0"
            x2={(i + 1) * 100}
            y2={canvasHeight}
            stroke={p.borderCol}
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1="0"
            y1={(i + 1) * 100}
            x2="1080"
            y2={(i + 1) * 100}
            stroke={p.borderCol}
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Ambient corner glows */}
      <div
        style={{
          position: 'absolute',
          top: isStory ? '-40px' : '-120px',
          right: '-120px',
          width: '520px',
          height: '520px',
          borderRadius: '9999px',
          backgroundColor: p.accent,
          opacity: p.isLight ? 0.08 : 0.07,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-180px',
          left: '-140px',
          width: '440px',
          height: '440px',
          borderRadius: '9999px',
          backgroundColor: p.green,
          opacity: p.isLight ? 0.06 : 0.05,
        }}
      />

      {/* Safe Container */}
      <div
        style={{
          width: '920px',
          height: isStory ? '1560px' : '1224px',
          marginTop: isStory ? '170px' : '64px',
          marginLeft: '80px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        {/* Brand Bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
            <img
              src={logoDataUri}
              width={72}
              height={72}
              alt="PaperPe"
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '16px',
                border: `2px solid ${p.borderCol}`,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ color: p.ink, fontSize: '30px', fontWeight: 700, lineHeight: 1.15 }}>
                PaperPe
              </span>
              <span style={{ color: p.muted, fontSize: '17px', fontWeight: 600, lineHeight: 1.2 }}>
                paperpe.in · @paperpe.in
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '10px 22px',
              borderRadius: '9999px',
              backgroundColor: p.cardBg,
              border: `2px solid ${p.borderCol}`,
              color: totalSlides > 1 ? p.muted : p.accent,
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            {totalSlides > 1 ? `${slideIndex + 1} / ${totalSlides}` : 'paperpe.in'}
          </div>
        </div>

        {/* Main Infographic Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            justifyContent: backdropDataUri ? 'space-between' : 'center',
            paddingTop: '14px',
            paddingBottom: '14px',
            gap: '18px',
          }}
        >
          {/* Upper Poster Header Zone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Kicker pill */}
            <div style={{ display: 'flex', flexDirection: 'row' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '7px 16px',
                  borderRadius: '9999px',
                  backgroundColor: p.cardBg,
                  border: `1.5px solid ${p.borderCol}`,
                  color: p.accent,
                  fontSize: '15px',
                  fontWeight: 700,
                  letterSpacing: '2px',
                }}
              >
                {slide.kicker}
              </div>
            </div>

            {/* Headline */}
            <div
              style={{
                color: p.ink,
                fontSize: headlineSize,
                fontWeight: 700,
                lineHeight: 1.14,
                letterSpacing: '-1px',
              }}
            >
              {slide.headline}
            </div>

            {/* Lead Copy */}
            <div
              style={{
                color: p.muted,
                fontSize: bodySize,
                fontWeight: 400,
                lineHeight: 1.42,
              }}
            >
              {slide.body}
            </div>
          </div>

          {/* Lower Data Showcase Zone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* KPI Strip */}
          {slide.kpis && slide.kpis.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'row', gap: '16px', marginTop: '4px' }}>
              {slide.kpis.map((kpi, idx) => {
                const col =
                  kpi.tone === 'green' ? p.green : kpi.tone === 'red' ? p.red : p.accent;
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      padding: '18px 20px',
                      borderRadius: '20px',
                      backgroundColor: p.cardBg,
                      border: `2px solid ${p.borderCol}`,
                      borderTop: `4px solid ${col}`,
                    }}
                  >
                    <span
                      style={{
                        color: p.muted,
                        fontSize: '13px',
                        fontWeight: 700,
                        letterSpacing: '1.5px',
                      }}
                    >
                      {kpi.label}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                      {kpi.iconDataUri ? (
                        <img
                          src={kpi.iconDataUri}
                          width={32}
                          height={32}
                          alt={kpi.symbol || ''}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '9999px',
                            border: `1.5px solid ${p.borderCol}`,
                            flexShrink: 0,
                          }}
                        />
                      ) : null}
                      <span
                        style={{
                          color: col,
                          fontFamily: 'GeistMono',
                          fontSize: '26px',
                          fontWeight: 700,
                        }}
                      >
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
                gap: '14px',
                padding: '24px 30px',
                borderRadius: '26px',
                backgroundColor: p.cardBg,
                border: `2px solid ${p.borderCol}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    color: p.ink,
                    fontSize: '17px',
                    fontWeight: 700,
                    letterSpacing: '1.2px',
                  }}
                >
                  {slide.chartSvg.title}
                </span>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: '9999px',
                    backgroundColor: p.elevatedBg,
                    border: `1.5px solid ${p.borderCol}`,
                    color: p.accent,
                    fontFamily: 'GeistMono',
                    fontSize: '14px',
                    fontWeight: 700,
                  }}
                >
                  {slide.chartSvg.badge}
                </span>
              </div>

              {renderChartPlot(slide.chartSvg.kind, p, slide.chartSvg.customSeries)}

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  color: p.muted,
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

          {/* Side-by-Side Comparison Infographic */}
          {slide.comparison ? (
            <div style={{ display: 'flex', flexDirection: 'row', gap: '18px', marginTop: '4px' }}>
              {/* Left Red Column */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  padding: '26px 26px',
                  borderRadius: '24px',
                  backgroundColor: p.cardBg,
                  border: `2px solid ${p.red}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '28px',
                      height: '28px',
                      borderRadius: '14px',
                      backgroundColor: p.red,
                      color: '#FFFFFF',
                      fontSize: '16px',
                      fontWeight: 700,
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round">
                      <line x1="6" y1="6" x2="18" y2="18" />
                      <line x1="18" y1="6" x2="6" y2="18" />
                    </svg>
                  </div>
                  <span
                    style={{
                      color: p.red,
                      fontSize: '16px',
                      fontWeight: 700,
                      letterSpacing: '1.2px',
                    }}
                  >
                    {slide.comparison.leftTitle}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {slide.comparison.leftItems.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: '10px',
                      }}
                    >
                      <span style={{ color: p.red, fontSize: '20px', fontWeight: 700 }}>•</span>
                      <span style={{ color: p.muted, fontSize: '21px', lineHeight: 1.35 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Green/Accent Column */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  padding: '26px 26px',
                  borderRadius: '24px',
                  backgroundColor: p.elevatedBg,
                  border: `2px solid ${p.green}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '28px',
                      height: '28px',
                      borderRadius: '14px',
                      backgroundColor: p.green,
                      color: '#000000',
                      fontSize: '16px',
                      fontWeight: 700,
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#000000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="5 12 10 17 19 7" />
                    </svg>
                  </div>
                  <span
                    style={{
                      color: p.green,
                      fontSize: '16px',
                      fontWeight: 700,
                      letterSpacing: '1.2px',
                    }}
                  >
                    {slide.comparison.rightTitle}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {slide.comparison.rightItems.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: '10px',
                      }}
                    >
                      <span style={{ color: p.green, fontSize: '20px', fontWeight: 700 }}>•</span>
                      <span style={{ color: p.ink, fontSize: '21px', fontWeight: 600, lineHeight: 1.35 }}>
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* Numbered Step-Flow Diagram */}
          {slide.steps && slide.steps.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '4px' }}>
              {slide.steps.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: '20px',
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
                      width: '54px',
                      height: '54px',
                      borderRadius: '16px',
                      backgroundColor: p.accent,
                      color: p.isLight ? '#FFFFFF' : '#080A08',
                      fontFamily: 'GeistMono',
                      fontSize: '22px',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {step.num}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1 }}>
                    <span style={{ color: p.ink, fontSize: '23px', fontWeight: 700 }}>
                      {step.title}
                    </span>
                    <span style={{ color: p.muted, fontSize: '19px', fontWeight: 400 }}>
                      {step.detail}
                    </span>
                  </div>
                  <span style={{ color: p.accent, fontSize: '24px', fontWeight: 700 }}>→</span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Bar Chart Card */}
          {!slide.chartSvg && slide.bars && slide.bars.length > 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '22px',
                padding: '28px 32px',
                borderRadius: '26px',
                backgroundColor: p.cardBg,
                border: `2px solid ${p.borderCol}`,
              }}
            >
              {slide.bars.map((b, idx) => {
                const barCol =
                  b.tone === 'green' ? p.green : b.tone === 'red' ? p.red : p.accent;
                const pct = Math.max(6, Math.min(100, b.pct));
                return (
                  <div
                    key={`${b.label}-${idx}`}
                    style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
                        {b.iconDataUri ? (
                          <img
                            src={b.iconDataUri}
                            width={32}
                            height={32}
                            alt={b.symbol || ''}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '9999px',
                              border: `1.5px solid ${p.borderCol}`,
                              flexShrink: 0,
                            }}
                          />
                        ) : null}
                        <span style={{ color: p.ink, fontSize: '21px', fontWeight: 600 }}>
                          {b.label}
                        </span>
                      </div>
                      <span
                        style={{
                          color: barCol,
                          fontFamily: 'GeistMono',
                          fontSize: '23px',
                          fontWeight: 700,
                        }}
                      >
                        {b.value}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        width: '100%',
                        height: '16px',
                        borderRadius: '8px',
                        backgroundColor: p.bg,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '16px',
                          borderRadius: '8px',
                          backgroundColor: barCol,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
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
                border: `2px solid ${p.borderCol}`,
                borderLeft: `6px solid ${p.accent}`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                <span
                  style={{
                    color: p.muted,
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '2.2px',
                  }}
                >
                  {slide.statLabel || ''}
                </span>
                <span
                  style={{
                    color: p.accent,
                    fontFamily: 'GeistMono',
                    fontSize: '48px',
                    fontWeight: 700,
                    lineHeight: 1.12,
                  }}
                >
                  {slide.statValue}
                </span>
                <span style={{ color: p.muted, fontSize: '21px', fontWeight: 400 }}>
                  {slide.statSub || ''}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '62px',
                  height: '62px',
                  borderRadius: '18px',
                  backgroundColor: p.elevatedBg,
                  border: `2px solid ${p.borderCol}`,
                  color: p.accent,
                  fontSize: '28px',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
              padding: '24px 30px',
              borderRadius: '22px',
              backgroundColor: p.cardBg,
              border: `2px solid ${p.accent}`,
              marginBottom: '26px',
            }}
          >
            <span
              style={{
                color: p.accent,
                fontFamily: 'GeistMono',
                fontSize: '25px',
                fontWeight: 700,
              }}
            >
              https://paperpe.in
            </span>
            <span style={{ color: p.ink, fontSize: '20px', fontWeight: 600 }}>
              Try Free · Link in Bio ↑
            </span>
          </div>
        ) : null}

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            borderTop: `2px solid ${p.borderCol}`,
            paddingTop: '24px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
            <img
              src={logoDataUri}
              width={32}
              height={32}
              alt="PaperPe"
              style={{ width: '32px', height: '32px', borderRadius: '8px' }}
            />
            <span style={{ color: p.muted, fontSize: '21px', fontWeight: 400 }}>
              {slide.footerNote || 'paperpe.in · Free Indian trading tools'}
            </span>
          </div>
          <span style={{ color: p.accent, fontSize: '21px', fontWeight: 700 }}>
            {rightFooter}
          </span>
        </div>
      </div>
    </div>
  );
}
