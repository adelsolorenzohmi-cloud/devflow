import { NextResponse } from 'next/server';
import { errorResponse, getSessionUser } from '@/lib/api';
import { getGitHubActivity } from '@/lib/github';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  try {
    const activity = await getGitHubActivity();
    return NextResponse.json(activity, { status: 200 });
  } catch (error) {
    console.error('Error fetching GitHub activity:', error);
    return errorResponse('GitHub activity is unavailable right now. Try again later.', 502);
  }
}
