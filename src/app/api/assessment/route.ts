import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createAssessment, getAssessmentsByUserId } from '@/lib/db';
import { generateBusinessPlan } from '@/lib/ai';
import { createBusinessPlan } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const assessments = getAssessmentsByUserId(userId);
  return NextResponse.json(assessments);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const answers = await request.json();

  // Create assessment
  const assessment = createAssessment({
    id: uuidv4(),
    userId,
    answers,
    createdAt: new Date().toISOString(),
  });

  // Generate business plan
  const plan = generateBusinessPlan(userId, assessment.id, answers);
  createBusinessPlan(plan);

  return NextResponse.json({ assessment, businessPlan: plan });
}
