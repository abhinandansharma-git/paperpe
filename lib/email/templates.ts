// ─── Email Templates ───────────────────────────────────────────────────────

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const baseStyle = `
  font-family: 'Helvetica Neue', Arial, sans-serif;
  background: #0D1117;
  color: #ffffff;
  padding: 40px 20px;
`;

const cardStyle = `
  max-width: 580px;
  margin: 0 auto;
  background: #161B22;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #21262D;
`;

const headerStyle = `
  background: linear-gradient(135deg, #00C076, #0070f3);
  padding: 32px 40px;
  text-align: center;
`;

const bodyStyle = `padding: 40px;`;

const btnStyle = `
  display: inline-block;
  background: #00C076;
  color: #0D1117;
  font-weight: 700;
  text-decoration: none;
  padding: 14px 32px;
  border-radius: 10px;
  font-size: 16px;
`;

const footerStyle = `
  text-align: center;
  color: #6B7280;
  font-size: 13px;
  padding: 24px 40px;
  border-top: 1px solid #21262D;
`;

// ─── Welcome Email ──────────────────────────────────────────────────────────
export function welcomeEmail({ name }: { name: string }) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  return {
    subject: `Welcome to PaperPe, ${name || 'Trader'} — Your ₹10L practice desk is live`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to PaperPe</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">

          <!-- Top Obsidian Brand Bar -->
          <tr>
            <td style="background-color:#000000;padding:24px 32px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="https://paperpe.in/brand/paperpe.png" width="48" height="48" alt="PaperPe" style="display:block;border-radius:12px;" />
                        </td>
                        <td valign="middle">
                          <span style="display:block;font-size:18px;font-weight:700;color:#f7f8f5;letter-spacing:-0.3px;">PaperPe</span>
                          <span style="display:block;font-size:12px;color:#8e968c;">India&apos;s Paper Trading Platform</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#141714;border:1px solid #262b25;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                      ₹10L Desk Ready
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Hero -->
          <tr>
            <td style="padding:36px 32px 24px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#CCFF00;">
                Welcome Aboard
              </p>
              <h1 style="margin:0 0 16px 0;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:400;line-height:1.12;letter-spacing:-0.6px;color:#ffffff;">
                Practice Indian markets risk-free, ${safeName}.
              </h1>
              <p style="margin:0;font-size:15px;line-height:1.65;color:#b2b9b0;">
                Your account is active with <strong style="color:#f7f8f5;">₹10,00,000 in virtual capital</strong>. Test NIFTY, BANKNIFTY, NSE stock options, GOLDM, and CRUDEOILM strategies with option chain analytics before risking a single rupee.
              </p>
            </td>
          </tr>

          <!-- 3-Column KPI Strip -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #CCFF00;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Virtual Capital</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#CCFF00;">₹10,00,000</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #00C805;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Calculators</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#00C805;">22 Free</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #CCFF00;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Real Risk</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#f7f8f5;">₹0 · No KYC</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Feature Checklist -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:8px 18px;">
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#CCFF00;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">01</span>
                    <a href="https://paperpe.in/trade" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">Simulate F&amp;O &amp; MCX Trades</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;">Practice execution, trailing SL, and margin sizing with ₹10L virtual capital.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#00C805;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">02</span>
                    <a href="https://paperpe.in/tools" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">22 Trading &amp; Wealth Calculators</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;">Option Greeks, Brokerage, India VIX bands, Pivots, CAGR/XIRR &amp; Tax Turnover.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#CCFF00;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">03</span>
                    <a href="https://paperpe.in/max-pain" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">Live Max Pain, PCR &amp; Option Chain</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;">Read intraday OI positioning and spot institutional support/resistance zones.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#00C805;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">04</span>
                    <a href="https://paperpe.in/indicators" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">Pro TradingView Pine Scripts</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;">Unlock ARIA SUPREME, OI Pulse, and complete multi-timeframe setups.</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Primary Pill CTA -->
          <tr>
            <td align="center" style="padding:0 32px 36px 32px;">
              <a href="https://paperpe.in/dashboard" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:15px 34px;border-radius:9999px;letter-spacing:-0.2px;">
                Open Your Dashboard →
              </a>
              <div style="margin-top:14px;">
                <a href="https://paperpe.in/tools" style="color:#00C805;font-size:13px;font-weight:600;text-decoration:none;">
                  Explore all 22 free calculators →
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#080a08;border-top:1px solid #1e231d;padding:24px 32px;text-align:center;">
              <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">
                Need help? Reply to this email or write to
                <a href="mailto:hello@paperpe.in" style="color:#CCFF00;text-decoration:none;">hello@paperpe.in</a>
              </p>
              <p style="margin:0 0 10px 0;font-size:12px;color:#8e968c;">
                <a href="https://t.me/paperpe_in" style="color:#8e968c;text-decoration:none;">Telegram</a>
                &nbsp;·&nbsp;
                <a href="https://www.instagram.com/paperpe.in/" style="color:#8e968c;text-decoration:none;">Instagram</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/1542569392265528" style="color:#8e968c;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/paperpe_in" style="color:#8e968c;text-decoration:none;">X</a>
              </p>
              <p style="margin:0;font-size:11px;color:#626a60;">
                PaperPe · Built for Indian Traders · <a href="https://paperpe.in" style="color:#CCFF00;text-decoration:none;">paperpe.in</a>
              </p>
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

// ─── Password Reset Email ───────────────────────────────────────────────────
export function passwordResetEmail({
  name,
  email,
  resetUrl,
}: {
  name?: string;
  email: string;
  resetUrl: string;
}) {
  const safeName = escapeHtml((name || email.split('@')[0] || 'Trader').trim());
  const safeEmail = escapeHtml(email.trim().toLowerCase());
  const safeUrl = escapeHtml(resetUrl);

  return {
    subject: 'Reset your PaperPe password',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your PaperPe Password</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">

          <!-- Top Obsidian Brand Bar -->
          <tr>
            <td style="background-color:#000000;padding:24px 32px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="https://paperpe.in/brand/paperpe.png" width="48" height="48" alt="PaperPe" style="display:block;border-radius:12px;" />
                        </td>
                        <td valign="middle">
                          <span style="display:block;font-size:18px;font-weight:700;color:#f7f8f5;letter-spacing:-0.3px;">PaperPe</span>
                          <span style="display:block;font-size:12px;color:#8e968c;">Account Security</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#141714;border:1px solid #262b25;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                      Password Reset
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Hero -->
          <tr>
            <td style="padding:36px 32px 24px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#CCFF00;">
                Recovery Request
              </p>
              <h1 style="margin:0 0 16px 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:400;line-height:1.15;letter-spacing:-0.5px;color:#ffffff;">
                Reset your password, ${safeName}.
              </h1>
              <p style="margin:0;font-size:15px;line-height:1.65;color:#b2b9b0;">
                We received a request to reset the PaperPe password for <strong style="color:#f7f8f5;">${safeEmail}</strong>. Click the button below to choose a new password. This link expires after one use.
              </p>
            </td>
          </tr>

          <!-- Primary Pill CTA -->
          <tr>
            <td align="center" style="padding:8px 32px 28px 32px;">
              <a href="${safeUrl}" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:15px 36px;border-radius:9999px;letter-spacing:-0.2px;">
                Set New Password →
              </a>
            </td>
          </tr>

          <!-- Security Notice & Copy Link Fallback -->
          <tr>
            <td style="padding:0 32px 32px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:18px 20px;">
                <tr>
                  <td>
                    <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">
                      Or paste this link into your browser
                    </p>
                    <p style="margin:0 0 16px 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;color:#CCFF00;word-break:break-all;">
                      ${safeUrl}
                    </p>
                    <p style="margin:0;font-size:13px;line-height:1.55;color:#8e968c;">
                      If you didn&apos;t request a password reset, you can safely ignore this email — your password will stay unchanged.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#080a08;border-top:1px solid #1e231d;padding:24px 32px;text-align:center;">
              <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">
                Security concern? Write to
                <a href="mailto:support@paperpe.in" style="color:#CCFF00;text-decoration:none;">support@paperpe.in</a>
              </p>
              <p style="margin:0 0 10px 0;font-size:12px;color:#8e968c;">
                <a href="https://t.me/paperpe_in" style="color:#8e968c;text-decoration:none;">Telegram</a>
                &nbsp;·&nbsp;
                <a href="https://www.instagram.com/paperpe.in/" style="color:#8e968c;text-decoration:none;">Instagram</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/1542569392265528" style="color:#8e968c;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/paperpe_in" style="color:#8e968c;text-decoration:none;">X</a>
              </p>
              <p style="margin:0;font-size:11px;color:#626a60;">
                PaperPe · Built for Indian Traders · <a href="https://paperpe.in" style="color:#CCFF00;text-decoration:none;">paperpe.in</a>
              </p>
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

function wrapBrandEmailLayout({
  title,
  subtitle = 'PaperPe Desk',
  badge = 'PaperPe',
  eyebrow,
  heading,
  lead,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  replyEmail = 'support@paperpe.in',
  unsubscribe = false,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  eyebrow: string;
  heading: string;
  lead?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  replyEmail?: string;
  unsubscribe?: boolean;
}) {
  const safeTitle = escapeHtml(title);
  const safeSubtitle = escapeHtml(subtitle);
  const safeBadge = escapeHtml(badge);
  const safeEyebrow = escapeHtml(eyebrow);
  const safeHeading = escapeHtml(heading);
  const safeReplyEmail = escapeHtml(replyEmail);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">

          <!-- Top Obsidian Brand Bar with PaperPe Logo -->
          <tr>
            <td style="background-color:#000000;padding:24px 32px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="https://paperpe.in/brand/paperpe.png" width="48" height="48" alt="PaperPe" style="display:block;border-radius:12px;" />
                        </td>
                        <td valign="middle">
                          <span style="display:block;font-size:18px;font-weight:700;color:#f7f8f5;letter-spacing:-0.3px;">PaperPe</span>
                          <span style="display:block;font-size:12px;color:#8e968c;">${safeSubtitle}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#141714;border:1px solid #262b25;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                      ${safeBadge}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Hero -->
          <tr>
            <td style="padding:36px 32px 20px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#CCFF00;">
                ${safeEyebrow}
              </p>
              <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:400;line-height:1.15;letter-spacing:-0.5px;color:#ffffff;">
                ${safeHeading}
              </h1>
              ${lead ? `<p style="margin:0;font-size:15px;line-height:1.65;color:#b2b9b0;">${lead}</p>` : ''}
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              ${bodyHtml}
            </td>
          </tr>

          ${
            ctaLabel && ctaUrl
              ? `<tr>
            <td align="center" style="padding:0 32px 36px 32px;">
              <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:15px 34px;border-radius:9999px;letter-spacing:-0.2px;">
                ${escapeHtml(ctaLabel)}
              </a>
            </td>
          </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td style="background-color:#080a08;border-top:1px solid #1e231d;padding:24px 32px;text-align:center;">
              <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">
                Need help? Reply to this email or write to
                <a href="mailto:${safeReplyEmail}" style="color:#CCFF00;text-decoration:none;">${safeReplyEmail}</a>
              </p>
              <p style="margin:0 0 10px 0;font-size:12px;color:#8e968c;">
                <a href="https://t.me/paperpe_in" style="color:#8e968c;text-decoration:none;">Telegram</a>
                &nbsp;·&nbsp;
                <a href="https://www.instagram.com/paperpe.in/" style="color:#8e968c;text-decoration:none;">Instagram</a>
                &nbsp;·&nbsp;
                <a href="https://www.youtube.com/@PaperPe_in" style="color:#8e968c;text-decoration:none;">YouTube</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/1542569392265528" style="color:#8e968c;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/paperpe_in" style="color:#8e968c;text-decoration:none;">X</a>
              </p>
              <p style="margin:0;font-size:11px;color:#626a60;">
                ${unsubscribe ? '<a href="https://paperpe.in/unsubscribe" style="color:#8e968c;text-decoration:none;">Unsubscribe</a> &nbsp;·&nbsp; ' : ''}PaperPe · Built for Indian Traders · <a href="https://paperpe.in" style="color:#CCFF00;text-decoration:none;">paperpe.in</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Purchase Confirmation ───────────────────────────────────────────────────
export function purchaseEmail({
  name,
  productName,
  amount,
  orderId,
}: {
  name: string;
  productName: string;
  amount: number;
  orderId: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeProduct = escapeHtml(productName || 'PaperPe Indicator');
  const safeOrderId = escapeHtml(orderId || '');
  const amountText = Number(amount || 0).toLocaleString('en-IN');

  const isPremium = /premium/i.test(productName || '');
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:20px 22px;margin-bottom:20px;">
      <tr>
        <td style="padding:8px 0;font-size:13px;color:#8e968c;border-bottom:1px solid #1e231d;">Product</td>
        <td align="right" style="padding:8px 0;font-size:14px;font-weight:700;color:#ffffff;border-bottom:1px solid #1e231d;">${safeProduct}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;font-size:13px;color:#8e968c;border-bottom:1px solid #1e231d;">Amount Paid</td>
        <td align="right" style="padding:10px 0;font-size:15px;font-weight:700;color:#CCFF00;border-bottom:1px solid #1e231d;">₹${amountText}</td>
      </tr>
      <tr>
        <td style="padding:10px 0 4px 0;font-size:13px;color:#8e968c;">Order ID</td>
        <td align="right" style="padding:10px 0 4px 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#d6dcd4;">${safeOrderId}</td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-left:3px solid #00C805;border-radius:12px;margin-bottom:18px;">
      <tr>
        <td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#d6dcd4;">
          <strong style="color:#00C805;">${isPremium ? 'Premium unlocked:' : 'Instant Download Ready:'}</strong> ${
            isPremium
              ? 'Open the paper terminal to use AI Coach diagnosis, weekly digest, and ₹10L refill. This monthly plan does not include Pine Script downloads.'
              : 'Sign in to your PaperPe dashboard with this email to download your <strong style="color:#ffffff;">.zip package</strong> (Pine Script source + TradingView setup guide) anytime — works on TradingView Free accounts.'
          }
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#1a0d0a;border:1px solid #5c1f16;border-radius:12px;">
      <tr>
        <td style="padding:14px 18px;font-size:12px;line-height:1.6;color:#fca5a5;">
          <strong style="color:#FF7B5C;">Personal License Notice:</strong> Licensed strictly for your personal TradingView use under <a href="https://paperpe.in/legal/terms" style="color:#FF9F87;text-decoration:underline;">PaperPe Terms</a>.
        </td>
      </tr>
    </table>`;

  return {
    subject: `Purchase Confirmed — ${productName}`,
    html: wrapBrandEmailLayout({
      title: `Purchase Confirmed — ${productName}`,
      subtitle: 'Billing & Fulfillment',
      badge: 'Order Confirmed',
      eyebrow: 'Payment Received',
      heading: /premium/i.test(productName || '')
        ? `Premium is active, ${safeName}.`
        : `Your indicator package is unlocked, ${safeName}.`,
      lead: /premium/i.test(productName || '')
        ? `Thank you for subscribing to <strong style="color:#f7f8f5;">${safeProduct}</strong> at ₹399/month. AI Coach diagnosis, weekly digest, and ₹10L refill are now on this account. Pine Scripts stay a separate catalog.`
        : `Thank you for purchasing <strong style="color:#f7f8f5;">${safeProduct}</strong>. This one-time Pine Script license is linked to your PaperPe account and does not unlock Premium.`,
      bodyHtml,
      ctaLabel: isPremium ? 'Open Premium desk →' : 'Download from Dashboard →',
      ctaUrl: isPremium ? 'https://paperpe.in/trade' : 'https://paperpe.in/dashboard',
      replyEmail: 'support@paperpe.in',
    }),
  };
}

// ─── Newsletter ─────────────────────────────────────────────────────────────
export function newsletterEmail({
  subject,
  headline,
  body,
  ctaText = 'Read Full Brief →',
  ctaUrl = 'https://paperpe.in/blog',
}: {
  subject: string;
  headline: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
}) {
  const safeBody = body.includes('<') ? body : `<p style="margin:0;font-size:15px;line-height:1.7;color:#d6dcd4;">${renderParagraphHtml(body)}</p>`;
  return {
    subject,
    html: wrapBrandEmailLayout({
      title: subject,
      subtitle: 'Market Brief & Research',
      badge: 'PaperPe Brief',
      eyebrow: 'Weekly Dispatch',
      heading: headline,
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:22px 24px;"><tr><td style="font-size:15px;line-height:1.7;color:#d6dcd4;">${safeBody}</td></tr></table>`,
      ctaLabel: ctaText,
      ctaUrl,
      replyEmail: 'hello@paperpe.in',
      unsubscribe: true,
    }),
  };
}

// ─── Branded Support / Direct Reply Email ───────────────────────────────────
function renderParagraphHtml(paragraph: string): string {
  const urlRe = /(https?:\/\/[^\s<>]+)/g;
  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = urlRe.exec(paragraph)) !== null) {
    const idx = match.index;
    if (idx > lastIndex) {
      parts.push(escapeHtml(paragraph.slice(lastIndex, idx)).replace(/\r?\n/g, '<br/>'));
    }
    const rawUrl = match[0];
    const trimmedUrl = rawUrl.replace(/[),.;!?]+$/, '');
    const trailing = rawUrl.slice(trimmedUrl.length);
    const safeUrl = escapeHtml(trimmedUrl);
    parts.push(`<a href="${safeUrl}" style="color:#CCFF00;text-decoration:underline;">${safeUrl}</a>`);
    if (trailing) {
      parts.push(escapeHtml(trailing));
    }
    lastIndex = idx + rawUrl.length;
  }
  if (lastIndex < paragraph.length) {
    parts.push(escapeHtml(paragraph.slice(lastIndex)).replace(/\r?\n/g, '<br/>'));
  }
  return parts.join('');
}

export function brandedMessageEmail({
  subject,
  message,
  senderSubtitle = 'Direct Support',
  badge = 'PaperPe Desk',
  eyebrow = 'Message from PaperPe',
  replyEmail = 'hello@paperpe.in',
  ctaLabel = 'Open PaperPe →',
  ctaUrl = 'https://paperpe.in/signup',
}: {
  subject: string;
  message: string;
  senderSubtitle?: string;
  badge?: string;
  eyebrow?: string;
  replyEmail?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}) {
  const safeSubject = escapeHtml(subject.trim() || 'Message from PaperPe');
  const safeSubtitle = escapeHtml(senderSubtitle);
  const safeBadge = escapeHtml(badge);
  const safeEyebrow = escapeHtml(eyebrow);
  const safeReplyEmail = escapeHtml(replyEmail);
  const safeCtaLabel = escapeHtml(ctaLabel);
  const safeCtaUrl = escapeHtml(ctaUrl);

  const paragraphs = message
    .trim()
    .split(/\r?\n\s*\r?\n+/)
    .filter(Boolean)
    .map((para) => {
      const htmlPara = renderParagraphHtml(para.trim());
      return `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.7;color:#d6dcd4;">${htmlPara}</p>`;
    })
    .join('\n                ');

  return {
    subject: subject.trim(),
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeSubject}</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">

          <!-- Top Obsidian Brand Bar -->
          <tr>
            <td style="background-color:#000000;padding:24px 32px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="https://paperpe.in/brand/paperpe.png" width="48" height="48" alt="PaperPe" style="display:block;border-radius:12px;" />
                        </td>
                        <td valign="middle">
                          <span style="display:block;font-size:18px;font-weight:700;color:#f7f8f5;letter-spacing:-0.3px;">PaperPe</span>
                          <span style="display:block;font-size:12px;color:#8e968c;">${safeSubtitle}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#141714;border:1px solid #262b25;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                      ${safeBadge}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Hero -->
          <tr>
            <td style="padding:36px 32px 20px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#CCFF00;">
                ${safeEyebrow}
              </p>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;line-height:1.2;letter-spacing:-0.4px;color:#ffffff;">
                ${safeSubject}
              </h1>
            </td>
          </tr>

          <!-- Message Card -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:24px 24px 8px 24px;">
                <tr>
                  <td>
                ${paragraphs}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Primary Pill CTA -->
          <tr>
            <td align="center" style="padding:0 32px 36px 32px;">
              <a href="${safeCtaUrl}" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:15px 34px;border-radius:9999px;letter-spacing:-0.2px;">
                ${safeCtaLabel}
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#080a08;border-top:1px solid #1e231d;padding:24px 32px;text-align:center;">
              <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">
                Need help? Reply to this email or write to
                <a href="mailto:${safeReplyEmail}" style="color:#CCFF00;text-decoration:none;">${safeReplyEmail}</a>
              </p>
              <p style="margin:0 0 10px 0;font-size:12px;color:#8e968c;">
                <a href="https://t.me/paperpe_in" style="color:#8e968c;text-decoration:none;">Telegram</a>
                &nbsp;·&nbsp;
                <a href="https://www.instagram.com/paperpe.in/" style="color:#8e968c;text-decoration:none;">Instagram</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/1542569392265528" style="color:#8e968c;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/paperpe_in" style="color:#8e968c;text-decoration:none;">X</a>
              </p>
              <p style="margin:0;font-size:11px;color:#626a60;">
                PaperPe · Built for Indian Traders · <a href="https://paperpe.in" style="color:#CCFF00;text-decoration:none;">paperpe.in</a>
              </p>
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

// ─── Website Update / Platform Release Announcement ─────────────────────────
export function websiteUpdateEmail({ name }: { name?: string } = {}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  return {
    subject: 'The New PaperPe is Live — 22 Free Tools, Live NSE Sentiment & ₹10L Desk',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>The New PaperPe is Live</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#f7f8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#0b0d0b;border:1px solid #262b25;border-radius:20px;overflow:hidden;">

          <!-- Top Obsidian Brand Bar -->
          <tr>
            <td style="background-color:#000000;padding:24px 32px;border-bottom:1px solid #1e231d;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="https://paperpe.in/brand/paperpe.png" width="48" height="48" alt="PaperPe" style="display:block;border-radius:12px;" />
                        </td>
                        <td valign="middle">
                          <span style="display:block;font-size:18px;font-weight:700;color:#f7f8f5;letter-spacing:-0.3px;">PaperPe</span>
                          <span style="display:block;font-size:12px;color:#8e968c;">India&apos;s Paper Trading Platform</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#141714;border:1px solid #262b25;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">
                      Platform Update
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Hero -->
          <tr>
            <td style="padding:36px 32px 24px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#CCFF00;">
                What&apos;s New On PaperPe.in
              </p>
              <h1 style="margin:0 0 16px 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:400;line-height:1.15;letter-spacing:-0.5px;color:#ffffff;">
                Sharper tools &amp; faster practice, ${safeName}.
              </h1>
              <p style="margin:0;font-size:15px;line-height:1.65;color:#b2b9b0;">
                We&apos;ve completely upgraded <strong style="color:#f7f8f5;">paperpe.in</strong> to help Indian F&amp;O and MCX traders test ideas, verify option costs, and track institutional sentiment before risking a single rupee of real capital.
              </p>
            </td>
          </tr>

          <!-- 3-Column KPI Strip -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #CCFF00;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Virtual Capital</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#CCFF00;">₹10,00,000</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #00C805;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Calculators</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#00C805;">22 Free</span>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" style="background-color:#121512;border:1px solid #262b25;border-top:3px solid #CCFF00;border-radius:14px;padding:14px 12px;" valign="top">
                    <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8e968c;">Real Risk</span>
                    <span style="display:block;margin-top:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:16px;font-weight:700;color:#f7f8f5;">₹0 · Instant</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- New Features & How Each Helps -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:8px 18px;">
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#CCFF00;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">01</span>
                    <a href="https://paperpe.in/trade" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">₹10L NSE F&amp;O + Evening MCX Practice Desk</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;"><strong style="color:#d6dcd4;">How it helps:</strong> Test NIFTY, BankNifty, GoldM &amp; CrudeOilM setups after work and rehearse hard stop-losses without blowing real savings in Month 1.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#00C805;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">02</span>
                    <a href="https://paperpe.in/tools" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">22 Free Calculators (Brokerage, VIX, Greeks, Sizing &amp; MTF)</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;"><strong style="color:#d6dcd4;">How it helps:</strong> Check exact STT/GST scalp breakeven, 1-SD VIX range, IV crush risk, CPR pivots, and safe lot count in 5 seconds before clicking Buy.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;border-bottom:1px solid #1e231d;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#CCFF00;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">03</span>
                    <a href="https://paperpe.in/insider" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">Live Max Pain, PCR Gauge &amp; FII/DII Cash Flows</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;"><strong style="color:#d6dcd4;">How it helps:</strong> Spot Thursday OI pinning magnets, overbought PCR traps, and institutional buying vs panic headlines in real time.</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#00C805;color:#000000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;margin-right:10px;">04</span>
                    <a href="https://paperpe.in/login" style="color:#f7f8f5;font-size:14px;font-weight:600;text-decoration:none;">Upgraded Login, Instant Access &amp; Password Recovery</a>
                    <span style="display:block;margin-top:4px;padding-left:38px;font-size:13px;color:#8e968c;"><strong style="color:#d6dcd4;">How it helps:</strong> Sign in instantly with Google or Email/Password — zero confirmation bottlenecks and fast reset emails straight from @paperpe.in.</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Honest 1-Line Review Ask -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#141714;border:1px solid #262b25;border-left:3px solid #CCFF00;border-radius:12px;">
                <tr>
                  <td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#d6dcd4;">
                    <strong style="color:#CCFF00;">1-line feedback request:</strong> Hit <strong>Reply</strong> and tell us which tool helped you most (or what you want improved next). Your real words help fellow Indian traders find PaperPe.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Primary Pill CTA -->
          <tr>
            <td align="center" style="padding:0 32px 36px 32px;">
              <a href="https://paperpe.in/dashboard" style="display:inline-block;background-color:#CCFF00;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:15px 34px;border-radius:9999px;letter-spacing:-0.2px;">
                Explore the New PaperPe →
              </a>
              <div style="margin-top:14px;">
                <a href="https://paperpe.in/tools" style="color:#00C805;font-size:13px;font-weight:600;text-decoration:none;">
                  Try all 22 free calculators →
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#080a08;border-top:1px solid #1e231d;padding:24px 32px;text-align:center;">
              <p style="margin:0 0 8px 0;font-size:13px;color:#b2b9b0;">
                Questions or feedback? Reply directly or write to
                <a href="mailto:hello@paperpe.in" style="color:#CCFF00;text-decoration:none;">hello@paperpe.in</a>
              </p>
              <p style="margin:0 0 10px 0;font-size:12px;color:#8e968c;">
                <a href="https://t.me/paperpe_in" style="color:#8e968c;text-decoration:none;">Telegram</a>
                &nbsp;·&nbsp;
                <a href="https://www.instagram.com/paperpe.in/" style="color:#8e968c;text-decoration:none;">Instagram</a>
                &nbsp;·&nbsp;
                <a href="https://www.youtube.com/@PaperPe_in" style="color:#8e968c;text-decoration:none;">YouTube</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/1542569392265528" style="color:#8e968c;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/paperpe_in" style="color:#8e968c;text-decoration:none;">X</a>
              </p>
              <p style="margin:0;font-size:11px;color:#626a60;">
                PaperPe · Built for Indian Traders · <a href="https://paperpe.in" style="color:#CCFF00;text-decoration:none;">paperpe.in</a>
              </p>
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

// ─── Promo Email ────────────────────────────────────────────────────────────
export function promoEmail({
  name,
  promoTitle,
  promoBody,
  discount,
  ctaUrl = 'https://paperpe.in/indicators',
}: {
  name: string;
  promoTitle: string;
  promoBody: string;
  discount?: string;
  ctaUrl?: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeBody = promoBody.includes('<') ? promoBody : renderParagraphHtml(promoBody);
  const badgeText = discount ? `${discount} Off` : 'Limited Offer';

  return {
    subject: `${promoTitle} — PaperPe`,
    html: wrapBrandEmailLayout({
      title: `${promoTitle} — PaperPe`,
      subtitle: 'PaperPe Indicators',
      badge: badgeText,
      eyebrow: 'Special Access',
      heading: promoTitle,
      lead: `Hey ${safeName}, here is your update on PaperPe's one-time TradingView indicator packages.`,
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:22px 24px;"><tr><td style="font-size:15px;line-height:1.7;color:#d6dcd4;">${safeBody}</td></tr></table>`,
      ctaLabel: 'View Indicator Packages →',
      ctaUrl,
      replyEmail: 'hello@paperpe.in',
      unsubscribe: true,
    }),
  };
}

// ─── Order Delivered Notification ───────────────────────────────────────────
export function orderDeliveredEmail({
  name,
  productName,
  orderId,
}: {
  name?: string;
  productName: string;
  orderId: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeProduct = escapeHtml(productName || 'PaperPe Indicator');
  const safeOrderId = escapeHtml(orderId || '');

  return {
    subject: `Delivered: Your ${productName} package is ready — PaperPe`,
    html: wrapBrandEmailLayout({
      title: `Delivered: ${productName}`,
      subtitle: 'Order Fulfillment',
      badge: 'Delivered',
      eyebrow: 'Ready to Install',
      heading: `Your ${safeProduct} files are live, ${safeName}.`,
      lead: `Order <strong style="color:#f7f8f5;">${safeOrderId}</strong> has been marked delivered. Access your package anytime from your PaperPe dashboard:`,
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:20px 24px;">
        <tr><td style="font-size:14px;line-height:1.7;color:#d6dcd4;">
          <strong style="color:#CCFF00;">3-Step TradingView Setup:</strong><br/>
          1. Open <a href="https://paperpe.in/dashboard" style="color:#CCFF00;text-decoration:underline;">paperpe.in/dashboard</a> and download your .zip archive.<br/>
          2. Open TradingView &rarr; Pine Editor &rarr; paste the <code>.pine</code> script.<br/>
          3. Click <strong>Save</strong> and <strong>Add to chart</strong> (works on free TradingView plans).
        </td></tr>
      </table>`,
      ctaLabel: 'Download Package Now →',
      ctaUrl: 'https://paperpe.in/dashboard',
      replyEmail: 'support@paperpe.in',
    }),
  };
}

// ─── Payment Failed Recovery Email ──────────────────────────────────────────
export function paymentFailedEmail({
  name,
  productName,
  amount,
  reason,
}: {
  name?: string;
  productName?: string;
  amount?: number;
  reason?: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeProduct = escapeHtml(productName || 'PaperPe Indicator');
  const safeReason = escapeHtml(reason || 'Bank or UPI confirmation did not finish');
  const amountLine = amount && amount > 0 ? ` (₹${Number(amount).toLocaleString('en-IN')})` : '';

  return {
    subject: `Payment incomplete for ${productName || 'PaperPe Indicator'} — Retry cleanly`,
    html: wrapBrandEmailLayout({
      title: 'Payment Incomplete — PaperPe Billing',
      subtitle: 'Billing Assistance',
      badge: 'Action Needed',
      eyebrow: 'Checkout Status',
      heading: `No worries, ${safeName} — you were not billed by PaperPe.`,
      lead: `Your recent attempt for <strong style="color:#f7f8f5;">${safeProduct}${amountLine}</strong> did not complete.`,
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:20px 24px;">
        <tr><td style="font-size:14px;line-height:1.7;color:#d6dcd4;">
          <strong style="color:#f7f8f5;">Status:</strong> ${safeReason}<br/>
          If money was debited by your bank during an interrupted UPI attempt, Razorpay auto-refunds uncaptured funds within 5–7 business days.
        </td></tr>
      </table>`,
      ctaLabel: 'Return to Indicators Store →',
      ctaUrl: 'https://paperpe.in/indicators',
      replyEmail: 'billing@paperpe.in',
    }),
  };
}

// ─── Waitlist / Early Access Welcome ────────────────────────────────────────
export function waitlistConfirmationEmail({ email }: { email: string }) {
  const safeName = escapeHtml((email.split('@')[0] || 'Trader').trim());
  return {
    subject: 'You’re on the PaperPe list — Start with ₹10L virtual capital free',
    html: wrapBrandEmailLayout({
      title: 'Welcome to PaperPe Updates',
      subtitle: 'India’s Paper Trading Platform',
      badge: 'Confirmed',
      eyebrow: 'Confirmed Subscriber',
      heading: `You’re in, ${safeName}.`,
      lead: 'You don’t have to wait — PaperPe’s ₹10,00,000 virtual desk, AI Coach, 18-lesson Academy, and all 22 F&O & MCX calculators are free to use right now.',
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-radius:16px;padding:18px 22px;">
        <tr><td style="font-size:14px;line-height:1.7;color:#d6dcd4;">
          &bull; <a href="https://paperpe.in/trade" style="color:#CCFF00;text-decoration:none;font-weight:600;">Virtual Practice Desk</a> — NIFTY, BANKNIFTY, stock options &amp; MCX Gold/Crude<br/>
          &bull; <a href="https://paperpe.in/learn" style="color:#CCFF00;text-decoration:none;font-weight:600;">Trading Academy</a> — 6 Tracks + Live Options Sandboxes<br/>
          &bull; <a href="https://calculators.paperpe.in" style="color:#CCFF00;text-decoration:none;font-weight:600;">22 Free Calculators</a> — VIX Range, Brokerage, Max Pain &amp; PCR
        </td></tr>
      </table>`,
      ctaLabel: 'Open Free ₹10L Virtual Desk →',
      ctaUrl: 'https://paperpe.in/trade',
      replyEmail: 'hello@paperpe.in',
      unsubscribe: true,
    }),
  };
}

// ─── Support Ticket / Inquiry Confirmation ──────────────────────────────────
export function supportTicketReplyEmail({
  name,
  ticketId,
  subject,
  message,
}: {
  name?: string;
  ticketId?: string;
  subject: string;
  message: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeTicket = escapeHtml(ticketId || 'Support Request');
  return brandedMessageEmail({
    subject: ticketId ? `[${ticketId}] ${subject}` : subject,
    message: `Hi ${safeName},\n\n${message}`,
    senderSubtitle: 'Customer Support',
    badge: safeTicket,
    eyebrow: 'Support Desk',
    replyEmail: 'support@paperpe.in',
    ctaLabel: 'Open Dashboard →',
    ctaUrl: 'https://paperpe.in/dashboard',
  });
}

// ─── Contest / Campus Room Milestone ────────────────────────────────────────
export function contestBadgeEmail({
  name,
  contestName,
  roomCode,
  highlight,
}: {
  name?: string;
  contestName: string;
  roomCode?: string;
  highlight: string;
}) {
  const safeName = escapeHtml((name || 'Trader').trim() || 'Trader');
  const safeContest = escapeHtml(contestName || 'Weekly Discipline Battle');
  const safeHighlight = escapeHtml(highlight);
  const url = roomCode
    ? `https://paperpe.in/contests?room=${encodeURIComponent(roomCode)}`
    : 'https://paperpe.in/contests';

  return {
    subject: `${contestName} Standings Update — PaperPe`,
    html: wrapBrandEmailLayout({
      title: `${contestName} — PaperPe Contests`,
      subtitle: 'Community Battles',
      badge: roomCode ? `Room ${roomCode}` : 'Battle Update',
      eyebrow: 'Risk-Adjusted Standings',
      heading: `Keep your streak alive, ${safeName}.`,
      lead: `<strong style="color:#f7f8f5;">${safeContest}</strong> (equal ₹10,00,000 virtual capital · ₹0 entry fees · educational badges only).`,
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121512;border:1px solid #262b25;border-left:3px solid #CCFF00;border-radius:12px;padding:16px 20px;"><tr><td style="font-size:14px;line-height:1.65;color:#d6dcd4;">${safeHighlight}</td></tr></table>`,
      ctaLabel: 'View Live Leaderboard →',
      ctaUrl: url,
      replyEmail: 'hello@paperpe.in',
    }),
  };
}
