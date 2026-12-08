'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/client';
import type { UserSummary } from '@/types/devflow';

export const PROFILE_UPDATED_EVENT = 'devflow:profile-updated';

interface UserAvatarProps {
  userId: string;
  name: string;
}

export default function UserAvatar({ userId, name }: UserAvatarProps) {
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadPhoto() {
      try {
        const profile = await apiRequest<UserSummary>('/api/profile');
        if (!isCancelled) setImage(profile.image ?? null);
      } catch {
        // The initial is shown if the photo cannot be loaded.
        if (!isCancelled) setImage(null);
      }
    }

    const handleUpdate = () => void loadPhoto();

    void loadPhoto();
    window.addEventListener(PROFILE_UPDATED_EVENT, handleUpdate);

    return () => {
      isCancelled = true;
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleUpdate);
    };
  }, [userId]);

  if (image) {
    return (
      // A small data URL, so next/image is not needed.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-800 text-sm font-bold text-white"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
