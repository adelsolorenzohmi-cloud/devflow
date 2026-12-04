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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const { id } = await params;

  try {
    const task = await prisma.task.findUnique({
      where: { id },
      include: TASK_INCLUDE,
    });

    if (!task) return errorResponse('Task not found', 404);

    return NextResponse.json(task, { status: 200 });
  } catch (error) {
    console.error('Error fetching task by ID:', error);
    return errorResponse('Failed to fetch task', 500);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const { id } = await params;
  const body = await readJsonObject(request);
  if (!body) return errorResponse('Invalid request body', 400);

  // Only the fields present in the request body are updated.
  const data: Prisma.TaskUncheckedUpdateInput = {};

  if (body.title !== undefined) {
    const title = optionalText(body.title);
    if (!title) return errorResponse('Title cannot be empty', 400);
    data.title = title;
  }

  if (body.description !== undefined) {
    data.description = optionalText(body.description);
  }

  if (body.status !== undefined) {
    if (!isTaskStatus(body.status)) return errorResponse('Invalid status', 400);
    data.status = body.status;
  }

  if (body.priority !== undefined) {
    if (!isTaskPriority(body.priority)) return errorResponse('Invalid priority', 400);
    data.priority = body.priority;
  }

  if (body.storyPoints !== undefined) {
    if (!isStoryPoints(body.storyPoints)) return errorResponse('Invalid story points', 400);
    data.storyPoints = body.storyPoints;
  }

  try {
    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return errorResponse('Task not found', 404);

    if (body.sprintId !== undefined) {
      const sprintId = optionalText(body.sprintId);
      if (sprintId) {
        const sprint = await prisma.sprint.findUnique({
          where: { id: sprintId },
          select: { id: true },
        });
        if (!sprint) return errorResponse('Selected sprint does not exist', 400);
      }
      data.sprintId = sprintId;
    }

    if (body.assigneeId !== undefined) {
      const assigneeId = optionalText(body.assigneeId);
      if (assigneeId) {
        const assignee = await prisma.user.findUnique({
          where: { id: assigneeId },
          select: { id: true },
        });
        if (!assignee) return errorResponse('Selected assignee does not exist', 400);
      }
      data.assigneeId = assigneeId;
    }

    const task = await prisma.task.update({
      where: { id },
      data,
      include: TASK_INCLUDE,
    });

    return NextResponse.json(task, { status: 200 });
  } catch (error) {
    console.error('Error updating task:', error);
    return errorResponse('Failed to update task', 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const { id } = await params;

  try {
    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return errorResponse('Task not found', 404);

    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error deleting task:', error);
    return errorResponse('Failed to delete task', 500);
  }
}
