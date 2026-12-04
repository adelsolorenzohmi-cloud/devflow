import { NextResponse } from 'next/server';
import { SAFE_USER_SELECT, errorResponse, getSessionUser } from '@/lib/api';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const user = await getSessionUser();
    if (!user) return errorResponse('Unauthorized', 401);

    try {
        const users = await prisma.user.findMany({
            select: SAFE_USER_SELECT,
            orderBy: { name: 'asc' },
        });

        return NextResponse.json(users, { status: 200 });
    } catch (error) {
        console.error('Error fetching users:', error);
        return errorResponse('Failed to fetch users', 500);
    }
}