import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createExpense, getExpensesByPlanId, deleteExpense, getActiveBusinessPlan } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const activePlan = getActiveBusinessPlan(userId);

  if (!activePlan) {
    return NextResponse.json({ expenses: [], totals: {} });
  }

  const expenses = getExpensesByPlanId(activePlan.id);

  // Calculate totals by category
  const totals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  return NextResponse.json({ expenses, totals });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const activePlan = getActiveBusinessPlan(userId);

  if (!activePlan) {
    return NextResponse.json({ error: 'No active business plan' }, { status: 404 });
  }

  const { category, description, amount, date } = await request.json();

  const expense = createExpense({
    id: uuidv4(),
    userId,
    businessPlanId: activePlan.id,
    category,
    description,
    amount,
    date,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json(expense);
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Expense ID required' }, { status: 400 });
  }

  deleteExpense(id);
  return NextResponse.json({ success: true });
}
