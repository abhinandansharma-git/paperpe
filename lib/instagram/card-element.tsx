import React from 'react';
import type { IgPostTemplate, IgSlide } from './content';

export interface CardPalette {
  bg: string;
  cardBg: string;
  borderCol: string;
  ink: string;
  muted: string;
  accent: string;
}

export function getCardPalette(theme: IgPostTemplate['theme']): CardPalette {
  const isLight = theme === 'stone-rule';
  return {
    bg: isLight ? '#F4F6F1' : theme === 'chart-stat' ? '#0D1117' : '#0A0C0A',
    cardBg: isLight ? '#FFFFFF' : '#141714',
    borderCol: isLight ? '#DDE1D7' : '#262B25',
    ink: isLight ? '#0D0F0D' : '#F7F8F5',
    muted: isLight ? '#464C44' : '#B5BBB3',
    accent: isLight ? '#008F04' : '#CCFF00',
  };
}

interface CardRenderProps {
  template: IgPostTemplate;
  slide: IgSlide;
  slideIndex: number;
  logoDataUri: string;
  format?: 'feed' | 'story';
}

export function InstagramCardElement({
  template,
  slide,
  slideIndex,
  logoDataUri,
  format = 'feed',
}: CardRenderProps): React.ReactElement {
  const { bg, cardBg, borderCol, ink, muted, accent } = getCardPalette(template.theme);
  const totalSlides = template.slides.length;
  const isStory = format === 'story';
  const rightFooter = isStory
    ? 'New Post · Follow @paperpe.in'
    : totalSlides > 1 && slideIndex < totalSlides - 1
      ? 'Swipe →'
      : 'Follow @paperpe.in';

  return (
    <div
      style={{
        width: '1080px',
        height: isStory ? '1920px' : '1350px',
        backgroundColor: bg,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        fontFamily: 'Geist',
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: 'absolute',
          top: isStory ? '-40px' : '-100px',
          right: '-120px',
          width: '480px',
          height: '480px',
          borderRadius: '9999px',
          backgroundColor: accent,
          opacity: 0.06,
        }}
      />

      <div
        style={{
          width: '920px',
          height: isStory ? '1560px' : '1224px',
          marginTop: isStory ? '170px' : '68px',
          marginLeft: '80px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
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
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <img
            src={logoDataUri}
            width={64}
            height={64}
            alt="PaperPe"
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              border: `2px solid ${borderCol}`,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <span
              style={{
                color: ink,
                fontSize: '30px',
                fontWeight: 700,
                lineHeight: 1.15,
              }}
            >
              PaperPe
            </span>
            <span
              style={{
                color: muted,
                fontSize: '17px',
                fontWeight: 600,
                lineHeight: 1.2,
              }}
            >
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
            backgroundColor: cardBg,
            border: `2px solid ${borderCol}`,
            color: totalSlides > 1 ? muted : accent,
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          {totalSlides > 1 ? `${slideIndex + 1} / ${totalSlides}` : 'paperpe.in'}
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          justifyContent: 'center',
          paddingTop: '24px',
          paddingBottom: '24px',
        }}
      >
        <div
          style={{
            color: accent,
            fontSize: '18px',
            fontWeight: 700,
            letterSpacing: '2.5px',
            marginBottom: '20px',
          }}
        >
          {slide.kicker}
        </div>

        <div
          style={{
            color: ink,
            fontSize: '56px',
            fontWeight: 700,
            lineHeight: 1.16,
            letterSpacing: '-1.2px',
            marginBottom: '26px',
          }}
        >
          {slide.headline}
        </div>

        <div
          style={{
            color: muted,
            fontSize: '29px',
            fontWeight: 400,
            lineHeight: 1.46,
            marginBottom: slide.bars?.length || slide.statValue ? '42px' : '0px',
          }}
        >
          {slide.body}
        </div>

        {slide.bars && slide.bars.length > 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '26px',
              padding: '32px 34px',
              borderRadius: '28px',
              backgroundColor: cardBg,
              border: `2px solid ${borderCol}`,
            }}
          >
            {slide.bars.map((b, idx) => {
              const barCol =
                b.tone === 'green' ? '#00C805' : b.tone === 'red' ? '#FF5000' : '#CCFF00';
              const pct = Math.max(5, Math.min(100, b.pct));
              return (
                <div
                  key={`${b.label}-${idx}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    width: '100%',
                  }}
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
                    <span
                      style={{
                        color: muted,
                        fontSize: '22px',
                        fontWeight: 600,
                      }}
                    >
                      {b.label}
                    </span>
                    <span
                      style={{
                        color: barCol,
                        fontFamily: 'GeistMono',
                        fontSize: '24px',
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
                      height: '14px',
                      borderRadius: '7px',
                      backgroundColor: bg,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '14px',
                        borderRadius: '7px',
                        backgroundColor: barCol,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : slide.statValue ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              padding: '34px 40px',
              borderRadius: '28px',
              backgroundColor: cardBg,
              border: `2px solid ${borderCol}`,
            }}
          >
            <span
              style={{
                color: muted,
                fontSize: '16px',
                fontWeight: 700,
                letterSpacing: '2.5px',
              }}
            >
              {slide.statLabel || ''}
            </span>
            <span
              style={{
                color: accent,
                fontFamily: 'GeistMono',
                fontSize: '54px',
                fontWeight: 700,
                lineHeight: 1.15,
              }}
            >
              {slide.statValue}
            </span>
            <span
              style={{
                color: muted,
                fontSize: '22px',
                fontWeight: 400,
              }}
            >
              {slide.statSub || ''}
            </span>
          </div>
        ) : null}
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
            backgroundColor: cardBg,
            border: `2px solid ${accent}`,
            marginBottom: '26px',
          }}
        >
          <span
            style={{
              color: accent,
              fontFamily: 'GeistMono',
              fontSize: '25px',
              fontWeight: 700,
            }}
          >
            https://paperpe.in
          </span>
          <span
            style={{
              color: ink,
              fontSize: '20px',
              fontWeight: 600,
            }}
          >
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
          borderTop: `2px solid ${borderCol}`,
          paddingTop: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <img
            src={logoDataUri}
            width={28}
            height={28}
            alt="PaperPe"
            style={{ width: '28px', height: '28px', borderRadius: '8px' }}
          />
          <span
            style={{
              color: muted,
              fontSize: '21px',
              fontWeight: 400,
            }}
          >
            {slide.footerNote || 'paperpe.in · Free Indian trading tools'}
          </span>
        </div>
        <span
          style={{
            color: accent,
            fontSize: '21px',
            fontWeight: 700,
          }}
        >
          {rightFooter}
        </span>
      </div>
      </div>
    </div>
  );
}
