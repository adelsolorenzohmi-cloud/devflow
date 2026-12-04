import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import {
  SAFE_USER_SELECT,
  errorResponse,
  getSessionUser,
  isStoryPoints,
  isTaskPriority,
  isTaskStatus,
  optionalText,
  readJsonObject,
} from '@/lib/api';
import { prisma } from '@/lib/prisma';

const TASK_INCLUDE = {
  assignee: { select: SAFE_USER_SELECT },
  sprint: true,
} satisfies Prisma.TaskInclude;

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const { searchParams } = new URL(request.url);
  const priority = searchParams.get('priority');
  const status = searchParams.get('status');
  const sprintId = searchParams.get('sprintId');

  const where: Prisma.TaskWhereInput = {
    ...(isTaskPriority(priority) ? { priority } : {}),
    ...(isTaskStatus(status) ? { status } : {}),
    ...(sprintId ? { sprintId } : {}),
  };

  try {
    const tasks = await prisma.task.findMany({
      where,
      include: TASK_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(tasks, { status: 200 });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return errorResponse('Failed to fetch tasks', 500);
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const body = await readJsonObject(request);
  if (!body) return errorResponse('Invalid request body', 400);

  const title = optionalText(body.title);
  if (!title) return errorResponse('Title is required', 400);

  const storyPoints = body.storyPoints ?? 1;
  if (!isStoryPoints(storyPoints)) return errorResponse('Invalid story points', 400);

  const sprintId = optionalText(body.sprintId);
  const assigneeId = optionalText(body.assigneeId);

  try {
    if (sprintId) {
      const sprint = await prisma.sprint.findUnique({
        where: { id: sprintId },
        select: { id: true },
      });
      if (!sprint) return errorResponse('Selected sprint does not exist', 400);
    }

    if (assigneeId) {
      const assignee = await prisma.user.findUnique({
        where: { id: assigneeId },
        select: { id: true },
      });
      if (!assignee) return errorResponse('Selected assignee does not exist', 400);
    }

    const task = await prisma.task.create({
      data: {
        title,
        description: optionalText(body.description),
        priority: isTaskPriority(body.priority) ? body.priority : 'Medium',
        status: isTaskStatus(body.status) ? body.status : 'TO_DO',
        storyPoints,
        sprintId,
        assigneeId,
      },
      include: TASK_INCLUDE,
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return errorResponse('Failed to create task', 500);
  }
}
