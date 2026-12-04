import { NextResponse } from 'next/server';
import {
    errorResponse,
    getSessionUser,
    isSprintStatus,
    optionalText,
    readJsonObject,
} from '@/lib/api';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    try {
        const sprints = await prisma.sprint.findMany({
            include: {
                tasks: { orderBy: { createdAt: 'desc' } },
            },
            orderBy: { startDate: 'desc' },
        });

        return NextResponse.json(sprints, { status: 200 });
    } catch (error) {
        console.error('Error fetching sprints:', error);
        return errorResponse('Failed to fetch sprints', 500);
    }
}

export async function POST(request: Request) {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const body = await readJsonObject(request);
    if (!body) return errorResponse('Invalid request body', 400);

    const name = optionalText(body.name);
    const startText = optionalText(body.startDate);
    const endText = optionalText(body.endDate);

    if (!name || !startText || !endText) {
        return errorResponse('Name, startDate, and endDate are required', 400);
    }

    const startDate = new Date(startText);
    const endDate = new Date(endText);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        return errorResponse('Invalid date format provided', 400);
    }

    if (endDate < startDate) {
        return errorResponse('End date must be on or after the start date', 400);
    }

    try {
        const sprint = await prisma.sprint.create({
            data: {
                name,
                startDate,
                endDate,
                status: isSprintStatus(body.status) ? body.status : 'Active',
            },
            include: { tasks: true },
        });

        return NextResponse.json(sprint, { status: 201 });
    } catch (error) {
        console.error('Error creating sprint:', error);
        return errorResponse('Failed to create sprint', 500);
    }
}