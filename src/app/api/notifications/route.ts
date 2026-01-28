import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getNotificationsByUserId, markNotificationRead, createNotification, getActiveBusinessPlan } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { isWithinInterval, addDays, parseISO, isBefore } from 'date-fns';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  // Check for upcoming task deadlines and create notifications
  const plan = getActiveBusinessPlan(userId);
  if (plan) {
    const today = new Date();
    const threeDaysFromNow = addDays(today, 3);

    plan.tasks.forEach(task => {
      if (!task.completed) {
        const dueDate = parseISO(task.dueDate);

        // Check if task is due within 3 days
        if (isWithinInterval(dueDate, { start: today, end: threeDaysFromNow })) {
          // Check if notification already exists
          const existingNotifications = getNotificationsByUserId(userId);
          const hasNotification = existingNotifications.some(
            n => n.taskId === task.id && !n.read
          );

          if (!hasNotification) {
            createNotification({
              id: uuidv4(),
              userId,
              taskId: task.id,
              message: `Reminder: "${task.title}" is due soon!`,
              read: false,
              createdAt: new Date().toISOString(),
            });
          }
        }

        // Check if task is overdue
        if (isBefore(dueDate, today)) {
          const existingNotifications = getNotificationsByUserId(userId);
          const hasOverdueNotification = existingNotifications.some(
            n => n.taskId === task.id && n.message.includes('overdue') && !n.read
          );

          if (!hasOverdueNotification) {
            createNotification({
              id: uuidv4(),
              userId,
              taskId: task.id,
              message: `"${task.title}" is overdue! Consider updating your timeline.`,
              read: false,
              createdAt: new Date().toISOString(),
            });
          }
        }
      }
    });
  }

  const notifications = getNotificationsByUserId(userId);
  const unread = notifications.filter(n => !n.read);

  return NextResponse.json({ notifications, unreadCount: unread.length });
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await request.json();
  const notification = markNotificationRead(id);

  return NextResponse.json(notification);
}
