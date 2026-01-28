import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getBusinessPlansByUserId, updateBusinessPlan } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { planId } = await request.json();

  // Deactivate all plans for this user
  const plans = getBusinessPlansByUserId(userId);
  plans.forEach(plan => {
    updateBusinessPlan(plan.id, { isActive: false });
  });

  // Activate the selected plan
  const activatedPlan = updateBusinessPlan(planId, { isActive: true });

  if (!activatedPlan) {
    return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, plan: activatedPlan });
}
