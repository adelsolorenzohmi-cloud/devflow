'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import SprintFormModal from '@/components/dashboard/SprintFormModal';
import VelocityChart from '@/components/dashboard/VelocityChart';
import GitHubFeed from '@/components/dashboard/GitHubFeed';
import BoardWorkspace from '@/components/kanban/BoardWorkspace';
import Alert from '@/components/ui/Alert';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Button, { buttonClasses } from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import { apiRequest, formatDate, getDaysRemaining, getErrorMessage } from '@/lib/client';
import type { SprintWithTasks } from '@/types/devflow';

const STATUS_TONES: Record<string, BadgeTone> = {
  Planned: 'slate',
  Active: 'blue',
  Completed: 'green',
};

interface Notice {
  variant: 'error' | 'success';
  message: string;
}

function countDone(sprint: SprintWithTasks): number {
  return sprint.tasks.filter((task) => task.status === 'DONE').length;
}

export default function DashboardPage() {
  const [sprints, setSprints] = useState<SprintWithTasks[]>([]);
  const [editor, setEditor] = useState<{ sprint: SprintWithTasks | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    let isCancelled = false;

    async function loadSprints() {
      try {
        const data = await apiRequest<SprintWithTasks[]>('/api/sprints');
        if (isCancelled) return;

        setSprints(data);
        setLoadError(null);
      } catch (error) {
        if (!isCancelled) setLoadError(getErrorMessage(error));
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    void loadSprints();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const handleDelete = async (sprint: SprintWithTasks) => {
    const confirmed = window.confirm(
      `Delete the sprint "${sprint.name}"? Its tasks will move to the Backlog.`
    );
    if (!confirmed) return;
    setNotice(null);

    try {
      await apiRequest(`/api/sprints/${sprint.id}`, 'DELETE');
      setNotice({ variant: 'success', message: 'Sprint deleted.' });
      reload();
    } catch (error) {
      setNotice({ variant: 'error', message: getErrorMessage(error) });
    }
  };

  const activeSprint = sprints.find((sprint) => sprint.status === 'Active') ?? null;
  const totalCount = activeSprint?.tasks.length ?? 0;
  const doneCount = activeSprint ? countDone(activeSprint) : 0;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const stats = [
    { label: 'Active Sprint', value: activeSprint?.name ?? 'None' },
    { label: 'Completed Tasks', value: `${doneCount} / ${totalCount}` },
    { label: 'Sprint Progress', value: `${percent}%` },
    {
      label: 'Days Remaining',
      value: activeSprint ? String(getDaysRemaining(activeSprint.endDate)) : '—',
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Team Sprint Dashboard"
        description="Track sprint progress and manage your team's sprints."
        actions={
          <>
            <Link href="/dashboard/board" className={buttonClasses({ variant: 'secondary' })}>
              Kanban Board
            </Link>
            <Button onClick={() => setEditor({ sprint: null })}>+ New Sprint</Button>
          </>
        }
      />

      {loadError ? (
        <Alert
          className="mb-6"
          action={
            <Button variant="secondary" size="sm" onClick={reload}>
              Try again
            </Button>
          }
        >
          {loadError}
        </Alert>
      ) : null}

      {notice ? (
        <Alert variant={notice.variant} className="mb-6">
          {notice.message}
        </Alert>
      ) : null}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {stat.label}
            </p>
            <p className="mt-2 truncate text-2xl font-bold text-slate-900">
              {loading ? '...' : stat.value}
            </p>
          </Card>
        ))}
      </div>

      {activeSprint ? (
        <Card className="mb-6">
          <label htmlFor="sprint-progress" className="text-sm font-semibold text-slate-800">
            {activeSprint.name}: {percent}% complete
          </label>
          <progress
            id="sprint-progress"
            value={percent}
            max={100}
            className="mt-2 h-3 w-full accent-blue-700"
          />
        </Card>
      ) : null}

      {!loading ? (
        <div className="mb-6">
          <BoardWorkspace
            key={sprints.map((sprint) => `${sprint.id}-${sprint.name}-${sprint.status}`).join()}
            embedded
            initialSprintId={activeSprint?.id ?? 'ALL'}
            onTasksChanged={reload}
          />
        </div>
      ) : null}

      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {!loading ? <VelocityChart sprints={sprints} /> : null}
        <GitHubFeed />
      </div>

      <section aria-labelledby="all-sprints-heading">
        <h2 id="all-sprints-heading" className="mb-3 text-lg font-bold text-slate-900">
          All Sprints
        </h2>

        {loading ? (
          <p role="status" className="text-sm text-slate-600">
            Loading sprints...
          </p>
        ) : sprints.length === 0 ? (
          <EmptyState
            title="No sprints yet"
            description="Create your first sprint to start tracking progress."
            action={<Button onClick={() => setEditor({ sprint: null })}>+ New Sprint</Button>}
          />
        ) : (
          <ul className="space-y-3">
            {sprints.map((sprint) => (
              <li key={sprint.id}>
                <Card className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold break-words text-slate-900">
                        {sprint.name}
                      </h3>
                      <Badge tone={STATUS_TONES[sprint.status]}>{sprint.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)} ·{' '}
                      {countDone(sprint)} / {sprint.tasks.length} tasks done
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditor({ sprint })}
                      aria-label={`Edit sprint ${sprint.name}`}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(sprint)}
                      aria-label={`Delete sprint ${sprint.name}`}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editor ? (
        <SprintFormModal
          sprint={editor.sprint}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setNotice({
              variant: 'success',
              message: editor.sprint ? 'Sprint updated.' : 'Sprint created.',
            });
            reload();
          }}
        />
      ) : null}
    </main>
  );
}
