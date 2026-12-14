import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminUser } from '@/lib/firebase/server';
import { collectOrganicVisibility } from '@/lib/analytics/visibility';

export const dynamic = 'force-dynamic';

/** Admin-only real-time organic visibility telemetry endpoint. */
export async function GET(req: NextRequest) {
  try {
    const user = await verifyAdminUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const report = await collectOrganicVisibility();
    return NextResponse.json(report, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load organic visibility metrics' },
      { status: 500 }
    );
  }
}
