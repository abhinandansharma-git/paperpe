import React from 'react';
import type { ScheduledReel } from './reels';

export function ReelCoverElement({
  reel,
  logoDataUri,
}: {
  reel: ScheduledReel;
  logoDataUri: string;
}) {
  const hookLine = reel.headline.length > 78 ? `${reel.headline.slice(0, 76).trimEnd()}…` : reel.headline;
  const rawSub = reel.caption.split('\n')[0]?.trim() || reel.title;
  const subLine = rawSub.length > 105 ? `${rawSub.slice(0, 103).trimEnd()}…` : rawSub;
  const tagLabel = (reel.tags?.[0] || 'OptionsTradingIndia').replace(/^#/, '').toUpperCase();
  const headlineFontSize = hookLine.length > 54 ? '54px' : hookLine.length > 38 ? '62px' : '70px';

  // 1080x1920 (9:16) Reel Cover with core copy locked inside center 920x920 safe zone
  // so IG's 1:1 Profile Grid crop and 9:16 Reels Explore preview both frame cleanly.
  return (
    <div
      style={{
        width: '1080px',
        height: '1920px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#060B09',
        backgroundImage:
          'radial-gradient(circle at 50% 28%, rgba(16, 185, 129, 0.28) 0%, rgba(6, 11, 9, 0) 62%), radial-gradient(circle at 80% 78%, rgba(204, 255, 0, 0.14) 0%, rgba(6, 11, 9, 0) 55%)',
        fontFamily: 'Geist',
        position: 'relative',
        padding: '80px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '210px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 26px',
          borderRadius: '9999px',
          backgroundColor: 'rgba(16, 185, 129, 0.14)',
          border: '2px solid rgba(16, 185, 129, 0.4)',
          color: '#6EE7B7',
          fontFamily: 'GeistMono',
          fontSize: '22px',
          fontWeight: 700,
          letterSpacing: '1.5px',
        }}
      >
        60-SECOND MARKET LESSON · REEL #{reel.day}
      </div>

      <div
        style={{
          width: '920px',
          minHeight: '860px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px',
          borderRadius: '38px',
          backgroundColor: 'rgba(13, 24, 19, 0.94)',
          border: '3px solid #10B981',
          boxShadow: '0 28px 80px rgba(0, 0, 0, 0.65)',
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
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '72px',
                height: '72px',
                borderRadius: '18px',
                backgroundColor: '#FFFFFF',
                padding: '6px',
              }}
            >
              <img src={logoDataUri} width={58} height={58} alt="PaperPe" style={{ width: '58px', height: '58px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#FFFFFF', fontSize: '30px', fontWeight: 700 }}>PaperPe</span>
              <span style={{ color: '#6EE7B7', fontSize: '18px', fontWeight: 600 }}>@paperpe.in</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: '12px',
              backgroundColor: '#CCFF00',
              color: '#051B11',
              fontFamily: 'GeistMono',
              fontSize: '19px',
              fontWeight: 700,
              letterSpacing: '1px',
            }}
          >
            {tagLabel}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px', marginBottom: '24px' }}>
          <div
            style={{
              color: '#FFFFFF',
              fontSize: headlineFontSize,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-1.5px',
            }}
          >
            {hookLine}
          </div>

          <div
            style={{
              color: '#D1FAE5',
              fontSize: '28px',
              fontWeight: 600,
              lineHeight: 1.38,
              paddingLeft: '20px',
              borderLeft: '5px solid #CCFF00',
            }}
          >
            {subLine}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 26px',
            borderRadius: '20px',
            backgroundColor: 'rgba(16, 185, 129, 0.16)',
            border: '2px solid rgba(110, 231, 183, 0.35)',
          }}
        >
          <span style={{ color: '#FFFFFF', fontSize: '24px', fontWeight: 700 }}>
            Watch Full Math → Save Before Open
          </span>
          <span
            style={{
              color: '#CCFF00',
              fontFamily: 'GeistMono',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            paperpe.in
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '210px',
          color: '#9CA3AF',
          fontSize: '24px',
          fontWeight: 600,
        }}
      >
        ₹10L Free NSE F&amp;O Practice Desk · Zero Real Loss
      </div>
    </div>
  );
}
