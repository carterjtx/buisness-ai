import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createChatMessage, getChatMessagesByUserId, getActiveBusinessPlan } from '@/lib/db';
import { generateChatResponse } from '@/lib/ai';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const messages = getChatMessagesByUserId(userId);

  return NextResponse.json(messages);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { message } = await request.json();

  // Save user message
  const userMessage = createChatMessage({
    id: uuidv4(),
    userId,
    role: 'user',
    content: message,
    createdAt: new Date().toISOString(),
  });

  // Get business plan for context
  const businessPlan = getActiveBusinessPlan(userId);

  // Generate AI response
  const responseContent = generateChatResponse(message, businessPlan || null);

  // Save assistant message
  const assistantMessage = createChatMessage({
    id: uuidv4(),
    userId,
    role: 'assistant',
    content: responseContent,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ userMessage, assistantMessage });
}
