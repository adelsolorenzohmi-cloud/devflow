'use client';

import React, { useEffect, useState } from 'react';
import Alert from '@/components/ui/Alert';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { apiRequest, getErrorMessage } from '@/lib/client';
import type { GitHubActivity } from '@/lib/github';

function getTone(item: GitHubActivity): BadgeTone {
  if (item.type === 'commit') return 'blue';
  if (item.label.endsWith('Merged')) return 'green';
  return item.label.endsWith('Open') ? 'amber' : 'slate';
}

function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function GitHubFeed() {
  const [items, setItems] = useState<GitHubActivity[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadActivity() {
      try {
        const data = await apiRequest<GitHubActivity[]>('/api/github');
        if (!isCancelled) setItems(data);
      } catch (error) {
        if (!isCancelled) setErrorMessage(getErrorMessage(error));
      }
    }

    void loadActivity();

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold text-slate-900">GitHub Activity &amp; PR Status</h2>

      {errorMessage ? (
        <Alert>{errorMessage}</Alert>
      ) : !items ? (
        <p role="status" className="text-sm text-slate-600">
          Loading activity...
        </p>
      ) : items.length === 0 ? (
        <EmptyState title="No recent activity" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={getTone(item)}>{item.label}</Badge>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 text-sm font-medium break-words text-slate-900 hover:underline"
                >
                  {item.title}
                </a>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {item.author} · {formatDateTime(item.date)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
