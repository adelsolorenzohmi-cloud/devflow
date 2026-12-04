import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import type { SprintStatus, TaskPriority, TaskStatus } from '@/types/devflow';

const TASK_STATUSES: readonly TaskStatus[] = ['TO_DO', 'IN_PROGRESS', 'UNDER_REVIEW', 'DONE'];
const TASK_PRIORITIES: readonly TaskPriority[] = ['High', 'Medium', 'Low'];
const SPRINT_STATUSES: readonly SprintStatus[] = ['Planned', 'Active', 'Completed'];
const STORY_POINTS: readonly number[] = [1, 2, 3, 5, 8, 13];

/** User fields that are safe to send to the browser (never passwordHash). */
export const SAFE_USER_SELECT = {
    id: true,
    name: true,
    email: true,
    role: true,
} as const;

export function isTaskStatus(value: unknown): value is TaskStatus {
    return TASK_STATUSES.some((status) => status === value);
}

export function isTaskPriority(value: unknown): value is TaskPriority {
    return TASK_PRIORITIES.some((priority) => priority === value);
}

export function isSprintStatus(value: unknown): value is SprintStatus {
    return SPRINT_STATUSES.some((status) => status === value);
}

export function isStoryPoints(value: unknown): value is number {
    return STORY_POINTS.some((points) => points === value);
}

export function errorResponse(message: string, status: number) {
    return NextResponse.json({ error: message }, { status });
}

/** Returns the logged-in user, or null when there is no session. */
export async function getSessionUser() {
    const session = await auth();
    return session?.user ?? null;
}

/** Reads a JSON object from the request, or null if the body is invalid. */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
    try {
        const body: unknown = await request.json();

        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
            return null;
        }

        return body as Record<string, unknown>;
    } catch {
        return null;
    }
}

/** Trims a text value. Empty or non-text values become null. */
export function optionalText(value: unknown): string | null {
    if (typeof value !== 'string') return null;

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}