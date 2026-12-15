import { NextRequest, NextResponse } from 'next/server';
import satori from 'satori';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let cachedFonts:
  | Array<{
      name: string;
      data: Buffer;
      weight: 400 | 600 | 700;
      style: 'normal';
    }>
  | null = null;

function getScorecardFonts() {
  if (cachedFonts) return cachedFonts;
  const fontsDir = path.join(process.cwd(), 'public', 'fonts');
  cachedFonts = [
    { name: 'Geist', data: fs.readFileSync(path.join(fontsDir, 'Geist-Regular.ttf')), weight: 400, style: 'normal' },
    { name: 'Geist', data: fs.readFileSync(path.join(fontsDir, 'Geist-SemiBold.ttf')), weight: 600, style: 'normal' },
    { name: 'Geist', data: fs.readFileSync(path.join(fontsDir, 'Geist-Bold.ttf')), weight: 700, style: 'normal' },
    { name: 'GeistMono', data: fs.readFileSync(path.join(fontsDir, 'GeistMono-Bold.ttf')), weight: 700, style: 'normal' },
  ];
  return cachedFonts;
}

let cachedLogoUri: string | null = null;

function getLogoDataUri(): string | undefined {
  if (cachedLogoUri) return cachedLogoUri;
  const p = path.join(process.cwd(), 'public', 'brand', 'logo-mark-dark.png');
  if (!fs.existsSync(p)) return undefined;
  cachedLogoUri = `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  return cachedLogoUri;
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const traderName = (sp.get('name') || 'PaperPe Trader').slice(0, 28);
    const score = Math.max(0, Math.min(100, Math.round(Number(sp.get('score') || '85') || 85)));
    const winRate = Math.max(0, Math.min(100, Math.round(Number(sp.get('winRate') || '60') || 60)));
    const drawdown = Math.max(0, Math.min(100, Number(sp.get('dd') || '1.5') || 1.5)).toFixed(1);
    const tradesCount = Math.max(0, Math.min(9999, Math.round(Number(sp.get('trades') || '0') || 0)));
    const pnlRaw = Number(sp.get('pnl') || '0') || 0;
    const topSetup = (sp.get('setup') || 'VWAP Pullback').slice(0, 28);
    const period = (sp.get('period') || 'Discipline Scorecard').slice(0, 32);

    const pnlFormatted = `${pnlRaw >= 0 ? '+' : '-'}₹${Math.abs(Math.round(pnlRaw)).toLocaleString('en-IN')}`;
    const pnlColor = pnlRaw >= 0 ? '#00C805' : '#FF5000';
    const scoreGrade = score >= 90 ? 'A+ ELITE' : score >= 75 ? 'A DISCIPLINED' : score >= 60 ? 'B DEVELOPING' : 'C NEEDS RULES';
    const logoUri = getLogoDataUri();

    const element = (
      <div
        style={{
          width: '1200px',
          height: '675px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#060806',
          color: '#F7F8F5',
          padding: '44px 52px',
          fontFamily: 'Geist',
          border: '2px solid #222721',
        }}
      >
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {logoUri ? (
              <img src={logoUri} width={52} height={52} style={{ borderRadius: '12px' }} />
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '26px', fontWeight: 700, color: '#FFFFFF' }}>PaperPe</span>
              <span style={{ fontSize: '14px', color: '#8E968C', letterSpacing: '1.2px', textTransform: 'uppercase' }}>
                {period}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: '#141714',
              border: '1px solid #CCFF00',
              color: '#CCFF00',
              fontSize: '16px',
              fontWeight: 700,
              fontFamily: 'GeistMono',
            }}
          >
            {scoreGrade}
          </div>
        </div>

        {/* Center Hero */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '36px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <span style={{ fontSize: '15px', color: '#CCFF00', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>
              Verified ₹10L Practice Desk
            </span>
            <span style={{ fontSize: '46px', fontWeight: 700, marginTop: '8px', color: '#FFFFFF' }}>
              {traderName}
            </span>
            <span style={{ fontSize: '20px', color: '#9BA399', marginTop: '10px' }}>
              Best Edge: {topSetup} · {tradesCount} Closed Trades
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '250px',
              height: '200px',
              borderRadius: '28px',
              backgroundColor: '#111511',
              border: '2px solid #CCFF00',
            }}
          >
            <span style={{ fontSize: '13px', color: '#8E968C', letterSpacing: '1.8px', textTransform: 'uppercase' }}>
              Discipline Score
            </span>
            <span style={{ fontSize: '80px', fontWeight: 700, color: '#CCFF00', fontFamily: 'GeistMono', lineHeight: 1.05 }}>
              {score}
            </span>
            <span style={{ fontSize: '16px', color: '#B2B9B0', fontFamily: 'GeistMono' }}>OUT OF 100</span>
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div style={{ display: 'flex', gap: '18px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, backgroundColor: '#101310', border: '1px solid #262B25', borderRadius: '18px', padding: '18px 22px' }}>
            <span style={{ fontSize: '13px', color: '#8E968C', textTransform: 'uppercase' }}>Net P&amp;L</span>
            <span style={{ fontSize: '30px', fontWeight: 700, fontFamily: 'GeistMono', color: pnlColor, marginTop: '6px' }}>
              {pnlFormatted}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, backgroundColor: '#101310', border: '1px solid #262B25', borderRadius: '18px', padding: '18px 22px' }}>
            <span style={{ fontSize: '13px', color: '#8E968C', textTransform: 'uppercase' }}>Win Rate</span>
            <span style={{ fontSize: '30px', fontWeight: 700, fontFamily: 'GeistMono', color: '#FFFFFF', marginTop: '6px' }}>
              {winRate}%
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, backgroundColor: '#101310', border: '1px solid #262B25', borderRadius: '18px', padding: '18px 22px' }}>
            <span style={{ fontSize: '13px', color: '#8E968C', textTransform: 'uppercase' }}>Max Drawdown</span>
            <span style={{ fontSize: '30px', fontWeight: 700, fontFamily: 'GeistMono', color: '#FF5000', marginTop: '6px' }}>
              {drawdown}%
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, backgroundColor: '#101310', border: '1px solid #262B25', borderRadius: '18px', padding: '18px 22px' }}>
            <span style={{ fontSize: '13px', color: '#8E968C', textTransform: 'uppercase' }}>Practice Free</span>
            <span style={{ fontSize: '26px', fontWeight: 700, fontFamily: 'GeistMono', color: '#CCFF00', marginTop: '8px' }}>
              paperpe.in
            </span>
          </div>
        </div>
      </div>
    );

    const svg = await satori(element, {
      width: 1200,
      height: 675,
      fonts: getScorecardFonts(),
    });
    const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
        'Content-Disposition': 'inline; filename="paperpe-discipline-scorecard.png"',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to render scorecard' }, { status: 500 });
  }
}
