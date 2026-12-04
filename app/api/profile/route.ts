import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import {
  SAFE_USER_SELECT,
  errorResponse,
  getSessionUser,
  optionalText,
  readJsonObject,
} from '@/lib/api';
import { prisma } from '@/lib/prisma';

const PROFILE_SELECT = { ...SAFE_USER_SELECT, image: true } as const;
const PHOTO_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const MAX_PHOTO_LENGTH = 100_000;
const MAX_NAME_LENGTH = 80;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  try {
    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: PROFILE_SELECT,
    });
    if (!profile) return errorResponse('User not found', 404);

    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return errorResponse('Failed to fetch profile', 500);
  }
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return errorResponse('Unauthorized', 401);

  const body = await readJsonObject(request);
  if (!body) return errorResponse('Invalid request body', 400);

  const data: Prisma.UserUpdateInput = {};

  if (body.name !== undefined) {
    const name = optionalText(body.name);
    if (!name || name.length > MAX_NAME_LENGTH) {
      return errorResponse(`Name must be 1 to ${MAX_NAME_LENGTH} characters`, 400);
    }
    data.name = name;
  }

  // null removes the photo.
  if (body.image === null) {
    data.image = null;
  } else if (body.image !== undefined) {
    const image = body.image;
    if (
      typeof image !== 'string' ||
      image.length > MAX_PHOTO_LENGTH ||
      !PHOTO_PATTERN.test(image)
    ) {
      return errorResponse('Photo must be a small JPEG image', 400);
    }
    data.image = image;
  }

  try {
    const profile = await prisma.user.update({
      where: { id: user.id },
      data,
      select: PROFILE_SELECT,
    });

    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
    console.error('Error updating profile:', error);
    return errorResponse('Failed to update profile', 500);
  }
}
