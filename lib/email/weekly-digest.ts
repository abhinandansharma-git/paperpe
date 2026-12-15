import type { TraderBehaviorReport } from '@/lib/trading/coach';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function weeklyCoachDigestEmail(params: {
  name: string;
  report: TraderBehaviorReport;
}) {
  const { name, report } = params;
  const safeName = esc(name || 'Trader');
  const pnlText = `${report.totalPnl >= 0 ? '+' : '-'}₹${Math.abs(Math.round(report.totalPnl)).toLocaleString('en-IN')}`;
  const pnlColor = report.totalPnl >= 0 ? '#00C805' : '#FF5000';
  const topSetup = esc(report.setupStats[0]?.setup || 'VWAP Pullback');
  const topLeak = esc(report.mistakesSummary[0]?.title || 'No critical rule leaks recorded');

  const mondayRule =
    report.noSlCount > 0
      ? 'Set a hard Stop Loss on 100% of orders before clicking Buy/Sell.'
      : report.revengeTradesCount > 0
        ? 'Enable the 15-Minute Revenge Cooldown in /trade so a loss never triggers an immediate re-entry.'
        : 'Wait until 9:30 AM IST for the opening range before taking your highest-conviction setup.';

  const insightsHtml = (
    report.personalizedInsights.length > 0
      ? report.personalizedInsights.slice(0, 4)
      : [
          'Keep logging setups and post-trade emotions on /trade so your AI Coach discovers your strongest weekday and time window.',
        ]
  )
    .map(
      (line) =>
        `<li style="margin:0 0 8px 0;color:#d6dcd4;font-size:13px;line-height:1.55;">${esc(line)}</li>`
    )
    .join('');

  return {
    subject: `Your Weekly AI Coach Digest: Discipline ${report.disciplineScore}/100 · ${pnlText}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background-color:#000000;padding:22px 28px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <img src="https://paperpe.in/brand/logo-mark.png" width="42" height="42" alt="PaperPe" style="vertical-align:middle;border-radius:10px;margin-right:10px;" />
                    <strong style="font-size:18px;color:#ffffff;vertical-align:middle;">PaperPe AI Coach</strong>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#141714;border:1px solid #CCFF00;color:#CCFF00;font-size:11px;font-weight:700;text-transform:uppercase;">
                      Weekly Review
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;color:#ffffff;">
                Sunday Behavior Report, ${safeName}.
              </h1>
              <p style="margin:0 0 22px 0;font-size:14px;color:#b2b9b0;line-height:1.6;">
                Here is your quantitative Fitbit-style execution summary before Monday&apos;s 9:15 AM bell.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
                <tr>
                  <td width="32%" style="background:#121512;border:1px solid #262b25;border-top:3px solid #CCFF00;border-radius:12px;padding:12px;">
                    <span style="display:block;font-size:10px;color:#8e968c;text-transform:uppercase;">Discipline Score</span>
                    <span style="display:block;margin-top:4px;font-family:monospace;font-size:20px;font-weight:700;color:#CCFF00;">${report.disciplineScore}/100</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background:#121512;border:1px solid #262b25;border-top:3px solid ${pnlColor};border-radius:12px;padding:12px;">
                    <span style="display:block;font-size:10px;color:#8e968c;text-transform:uppercase;">Net P&amp;L (${report.closedTrades}T)</span>
                    <span style="display:block;margin-top:4px;font-family:monospace;font-size:20px;font-weight:700;color:${pnlColor};">${pnlText}</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background:#121512;border:1px solid #262b25;border-top:3px solid #FF5000;border-radius:12px;padding:12px;">
                    <span style="display:block;font-size:10px;color:#8e968c;text-transform:uppercase;">Max Drawdown</span>
                    <span style="display:block;margin-top:4px;font-family:monospace;font-size:20px;font-weight:700;color:#FF5000;">${report.maxDrawdownPct}%</span>
                  </td>
                </tr>
              </table>

              <div style="background:#121512;border:1px solid #262b25;border-radius:14px;padding:16px 18px;margin-bottom:18px;">
                <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;color:#CCFF00;text-transform:uppercase;">Key Patterns Detected</p>
                <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">Best Setup: <strong style="color:#ffffff;">${topSetup}</strong> · Primary Focus: <strong style="color:#ffffff;">${topLeak}</strong></p>
                <ul style="margin:8px 0 0 16px;padding:0;">
                  ${insightsHtml}
                </ul>
              </div>

              <div style="background:#141714;border:1px solid #262b25;border-left:3px solid #CCFF00;border-radius:12px;padding:14px 16px;margin-bottom:24px;">
                <p style="margin:0;font-size:13px;color:#f7f8f5;line-height:1.55;">
                  <strong style="color:#CCFF00;">1 Rule for Monday 9:15 AM:</strong> ${esc(mondayRule)}
                </p>
              </div>

              <div style="text-align:center;">
                <a href="https://paperpe.in/trade" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:14px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:999px;">
                  Open /trade &amp; Replay Desk →
                </a>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background:#080a08;border-top:1px solid #1e231d;padding:18px 28px;text-align:center;font-size:11px;color:#8e968c;">
              PaperPe AI Coach · Reply to <a href="mailto:hello@paperpe.in" style="color:#CCFF00;text-decoration:none;">hello@paperpe.in</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}
