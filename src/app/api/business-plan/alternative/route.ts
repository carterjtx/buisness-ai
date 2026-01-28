import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getActiveBusinessPlan, getAssessmentsByUserId, createBusinessPlan, updateBusinessPlan } from '@/lib/db';
import { generateBusinessPlan } from '@/lib/ai';
import { AssessmentAnswers } from '@/types';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { keepCurrent } = await request.json();

  // Get the most recent assessment
  const assessments = getAssessmentsByUserId(userId);
  if (assessments.length === 0) {
    return NextResponse.json({ error: 'No assessment found. Please complete the assessment first.' }, { status: 404 });
  }

  const latestAssessment = assessments[assessments.length - 1];

  // Generate a new business plan with slight variations
  const modifiedAnswers: AssessmentAnswers = {
    ...latestAssessment.answers,
    // Shift some preferences to get a different business suggestion
    workStyle: latestAssessment.answers.workStyle.includes('solo')
      ? latestAssessment.answers.workStyle.filter(w => w !== 'solo').concat(['team'])
      : latestAssessment.answers.workStyle.filter(w => w !== 'team').concat(['solo']),
  };

  // If keeping current plan, just deactivate it temporarily
  if (keepCurrent) {
    const currentPlan = getActiveBusinessPlan(userId);
    if (currentPlan) {
      updateBusinessPlan(currentPlan.id, { isActive: false });
    }
  }

  // Generate new plan
  const newPlan = generateBusinessPlan(userId, latestAssessment.id, modifiedAnswers);
  createBusinessPlan(newPlan);

  return NextResponse.json({
    success: true,
    businessPlan: newPlan,
    message: 'Alternative business plan generated successfully!'
  });
}
