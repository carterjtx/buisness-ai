import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getBusinessPlansByUserId, getActiveBusinessPlan } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const plans = getBusinessPlansByUserId(userId);
  const activePlan = getActiveBusinessPlan(userId);

  return NextResponse.json({ plans, activePlan });
}
