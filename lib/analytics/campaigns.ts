type Visit = {
  referrer_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  visitor_id: string | null;
};

export function summarizeCampaigns(visits: Visit[]) {
  const groups = new Map<string, { source: string; medium: string; campaign: string; views: number; visitors: Set<string> }>();
  for (const row of visits) {
    const campaign = row.utm_campaign;
    if (!campaign) continue;
    const source = row.utm_source || row.referrer_source || 'unknown';
    const medium = row.utm_medium || 'unknown';
    const key = JSON.stringify([source, medium, campaign]);
    const group = groups.get(key) || { source, medium, campaign, views: 0, visitors: new Set<string>() };
    group.views++;
    if (row.visitor_id) group.visitors.add(row.visitor_id);
    groups.set(key, group);
  }
  return Array.from(groups.values(), ({ visitors, ...item }) => ({ ...item, visitors: visitors.size }))
    .sort((a, b) => b.visitors - a.visitors || b.views - a.views)
    .slice(0, 10);
}
