import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateTask, getActiveBusinessPlan } from '@/lib/db';

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { taskId, completed } = await request.json();

  const activePlan = getActiveBusinessPlan(userId);
  if (!activePlan) {
    return NextResponse.json({ error: 'No active business plan' }, { status: 404 });
  }

  const updatedTask = updateTask(activePlan.id, taskId, { completed });
  if (!updatedTask) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  return NextResponse.json(updatedTask);
}
