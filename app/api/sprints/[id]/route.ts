import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import {
    errorResponse,
    getSessionUser,
    isSprintStatus,
    optionalText,
    readJsonObject,
} from '@/lib/api';
import { prisma } from '@/lib/prisma';

interface RouteContext {
    params: Promise<{ id: string }>;
}

/** Converts a text value to a Date, or null when it is missing or invalid. */
function parseDate(value: unknown): Date | null {
    const text = optionalText(value);
    if (!text) return null;

    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? null : date;
}

export async function GET(_request: Request, { params }: RouteContext) {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { id } = await params;

    try {
        const sprint = await prisma.sprint.findUnique({
            where: { id },
            include: { tasks: { orderBy: { createdAt: 'desc' } } },
        });

        if (!sprint) return errorResponse('Sprint not found', 404);

        return NextResponse.json(sprint, { status: 200 });
    } catch (error) {
        console.error('Error fetching sprint by ID:', error);
        return errorResponse('Failed to fetch sprint', 500);
    }
}

export async function PATCH(request: Request, { params }: RouteContext) {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { id } = await params;
    const body = await readJsonObject(request);
    if (!body) return errorResponse('Invalid request body', 400);

    // Only the fields present in the request body are updated.
    const data: Prisma.SprintUpdateInput = {};

    if (body.name !== undefined) {
        const name = optionalText(body.name);
        if (!name) return errorResponse('Name cannot be empty', 400);
        data.name = name;
    }

    if (body.status !== undefined) {
        if (!isSprintStatus(body.status)) return errorResponse('Invalid status', 400);
        data.status = body.status;
    }

    const startDate = body.startDate === undefined ? undefined : parseDate(body.startDate);
    const endDate = body.endDate === undefined ? undefined : parseDate(body.endDate);

    if (startDate === null || endDate === null) {
        return errorResponse('Invalid date format provided', 400);
    }

    try {
        const existing = await prisma.sprint.findUnique({
            where: { id },
            select: { startDate: true, endDate: true },
        });
        if (!existing) return errorResponse('Sprint not found', 404);

        if ((endDate ?? existing.endDate) < (startDate ?? existing.startDate)) {
            return errorResponse('End date must be on or after the start date', 400);
        }

        if (startDate) data.startDate = startDate;
        if (endDate) data.endDate = endDate;

        const sprint = await prisma.sprint.update({
            where: { id },
            data,
            include: { tasks: true },
        });

        return NextResponse.json(sprint, { status: 200 });
    } catch (error) {
        console.error('Error updating sprint:', error);
        return errorResponse('Failed to update sprint', 500);
    }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { id } = await params;

    try {
        const existing = await prisma.sprint.findUnique({ where: { id }, select: { id: true } });
        if (!existing) return errorResponse('Sprint not found', 404);

        // The schema uses onDelete: SetNull, so the sprint's tasks move to the backlog.
        await prisma.sprint.delete({ where: { id } });

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (error) {
        console.error('Error deleting sprint:', error);
        return errorResponse('Failed to delete sprint', 500);
    }
}