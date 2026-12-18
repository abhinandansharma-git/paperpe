import { ROOT_DOMAIN } from '../seo/subdomains';

export function campaignLink(path: string, source: string, medium: string, campaign: string) {
  const tags = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign });
  return `https://${ROOT_DOMAIN}${path}?${tags}`;
}

// Order matters for topics that mention more than one concept.
const destinations: [RegExp, string][] = [
  [/theta|direction-right/, '/blog/theta-decay-options'],
  [/iv-crush/, '/blog/iv-crush-explained'],
  [/iron-condor/, '/blog/iron-condor-strategy-india'],
  [/drawdown|ruin/, '/tools/drawdown-risk'],
  [/brokerage/, '/tools/brokerage'],
  [/position-sizing/, '/tools/position-size'],
  [/max-pain|pre-expiry/, '/max-pain'],
  [/pcr/, '/pcr'],
  [/vix/, '/tools/vix-range'],
  [/mcx/, '/tools/mcx-tick'],
  [/payoff/, '/options-pl-calculator'],
  [/delta|gamma|greeks/, '/calculator'],
  [/pivot/, '/tools/pivots'],
  [/expectancy/, '/tools/expectancy'],
  [/mtf/, '/tools/mtf'],
  [/margin/, '/tools/margin'],
  [/averaging/, '/tools/averaging'],
  [/tax-turnover|turnover-tax/, '/tools/tax-turnover'],
  [/sip/, '/tools/sip'],
  [/swp/, '/tools/swp'],
  [/cagr/, '/tools/cagr-xirr'],
  [/fd-inflation/, '/tools/fd-rd-ppf'],
  [/revenge|journal|analytics|trader-mistakes/, '/blog/top-fo-trading-mistakes'],
  [/contest/, '/contests'],
  [/indicators/, '/indicators'],
  [/screener|gainers|losers|movers/, '/screener'],
  [/market-mood/, '/mood'],
  [/market-historic|market-news/, '/charts'],
  [/academy|fii-dii|bulk-deals|events-calendar/, '/learn'],
  [/paper-trade|virtual-terminal|price-alerts/, '/trade'],
];

export function topicLink(slug: string, source: string) {
  const path = destinations.find(([pattern]) => pattern.test(slug))?.[1] || '/tools';
  return campaignLink(path, source, 'organic_social', slug);
}

export function facebookCaption(caption: string, slug: string) {
  const [rawBody, rawTags] = caption.split('\n—\n');
  const body = (rawBody || '').trim();
  const hashtags = (rawTags || '')
    .split(/\s+/)
    .filter((t) => t.startsWith('#') && !/^#paperpe$/i.test(t))
    .slice(0, 4)
    .join(' ');
  const footer = hashtags ? `\n\n${hashtags}` : '';
  return `${body}\n\nExplore this topic on PaperPe\n${topicLink(slug, 'facebook')}${footer}`;
}
