/** Helpers used by client components. */

interface ApiErrorBody {
    error?: string;
}

/** Calls one of our API routes and throws an Error with a readable message if it fails. */
export async function apiRequest<T>(
    url: string,
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
    body?: object
): Promise<T> {
    const response = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Your session has ended. Please log in again.');
        }
        const message = (data as ApiErrorBody | null)?.error;
        throw new Error(message || 'Something went wrong. Please try again.');
    }

    return data as T;
}

export function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

/** Sprint dates are saved at midnight UTC, so they must be displayed in UTC. */
export function formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

/** Converts a saved date to the YYYY-MM-DD format used by date inputs. */
export function toDateInputValue(isoDate: string): string {
    return isoDate.slice(0, 10);
}

/** Whole calendar days from today until the end date (never negative). */
export function getDaysRemaining(endDateIso: string): number {
    const end = new Date(endDateIso).getTime();
    if (Number.isNaN(end)) return 0;

    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

    return Math.max(0, Math.round((end - today) / (1000 * 60 * 60 * 24)));
}