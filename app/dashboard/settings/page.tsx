'use client';

import React, { useEffect, useState } from 'react';
import { PROFILE_UPDATED_EVENT } from '@/components/common/UserAvatar';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { InputField } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import { apiRequest, getErrorMessage } from '@/lib/client';
import type { UserSummary } from '@/types/devflow';

const PHOTO_SIZE = 160;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface Notice {
  variant: 'error' | 'success';
  message: string;
}

/** Crops the image to a centered square and returns it as a small JPEG. */
async function resizePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = PHOTO_SIZE;
  canvas.height = PHOTO_SIZE;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not process the image.');

  const side = Math.min(bitmap.width, bitmap.height);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    PHOTO_SIZE,
    PHOTO_SIZE
  );
  bitmap.close();

  return canvas.toDataURL('image/jpeg', 0.8);
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserSummary | null>(null);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function loadProfile() {
      try {
        const data = await apiRequest<UserSummary>('/api/profile');
        if (isCancelled) return;

        setProfile(data);
        setName(data.name);
      } catch (error) {
        if (!isCancelled) setNotice({ variant: 'error', message: getErrorMessage(error) });
      }
    }

    void loadProfile();

    return () => {
      isCancelled = true;
    };
  }, []);

  const save = async (changes: { name?: string; image?: string | null }, message: string) => {
    setNotice(null);
    setSaving(true);
    try {
      const data = await apiRequest<UserSummary>('/api/profile', 'PATCH', changes);
      setProfile(data);
      setName(data.name);
      setNotice({ variant: 'success', message });
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
    } catch (error) {
      setNotice({ variant: 'error', message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Allows choosing the same file again later.
    input.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/') || file.size > MAX_FILE_BYTES) {
      setNotice({ variant: 'error', message: 'Choose an image smaller than 5 MB.' });
      return;
    }

    try {
      await save({ image: await resizePhoto(file) }, 'Photo updated.');
    } catch {
      setNotice({ variant: 'error', message: 'Could not read that image. Try a JPG or PNG.' });
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Settings" description="Update your profile photo and name." />

      {notice ? (
        <Alert variant={notice.variant} className="mb-4">
          {notice.message}
        </Alert>
      ) : null}

      {!profile ? (
        <p role="status" className="text-sm text-slate-600">
          {notice ? 'Profile unavailable.' : 'Loading profile...'}
        </p>
      ) : (
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            {profile.image ? (
              // A small data URL, so next/image is not needed.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.image}
                alt="Your profile photo"
                width={80}
                height={80}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-800 text-2xl font-bold text-white"
              >
                {profile.name.charAt(0).toUpperCase()}
              </span>
            )}

            <div className="space-y-2">
              <InputField
                id="profile-photo"
                label="Profile photo (JPG or PNG, up to 5 MB)"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={saving}
                onChange={handlePhotoChange}
              />
              {profile.image ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() => void save({ image: null }, 'Photo removed.')}
                >
                  Remove photo
                </Button>
              ) : null}
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void save({ name }, 'Name saved. Log in again to update it in the top bar.');
            }}
            className="space-y-4"
          >
            <InputField
              id="profile-name"
              label="Full Name"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save name'}
            </Button>
          </form>
        </Card>
      )}
    </main>
  );
}
