'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { apiRequest, getDaysRemaining } from '@/lib/client';
import type { SprintWithTasks } from '@/types/devflow';

export default function SprintStatus() {
    const pathname = usePathname();
    const [sprint, setSprint] = useState<SprintWithTasks | null>(null);
    const [message, setMessage] = useState<string | null>('Loading...');

    // Reloads when you move between dashboard pages.
    useEffect(() => {
        let isCancelled = false;

        async function loadSprint() {
            try {
                const sprints = await apiRequest<SprintWithTasks[]>('/api/sprints');
                if (isCancelled) return;

                const active = sprints.find((item) => item.status === 'Active') ?? null;
                setSprint(active);
                setMessage(active ? null : 'No active sprint.');
            } catch {
                if (!isCancelled) setMessage('Could not load sprint status.');
            }
        }

        void loadSprint();

        return () => {
            isCancelled = true;
        };
    }, [pathname]);

    const tasks = sprint?.tasks ?? [];
    const totalPoints = tasks.reduce((sum, task) => sum + task.storyPoints, 0);
    const donePoints = tasks
        .filter((task) => task.status === 'DONE')
        .reduce((sum, task) => sum + task.storyPoints, 0);
    const percent = totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;
    const daysLeft = sprint ? getDaysRemaining(sprint.endDate) : 0;

    return (
        <section aria-label="Sprint status" className="text-center">
            <h2 className="text-sm font-bold text-white">Sprint Status</h2>

            {message || !sprint ? (
                <p role="status" className="mt-2 text-xs text-slate-300">
                    {message}
                </p>
            ) : (
                <>
                    <svg viewBox="0 0 120 70" aria-hidden="true" className="mx-auto mt-3 w-36">
                        <path
                            d="M 10 60 A 50 50 0 0 1 110 60"
                            fill="none"
                            strokeWidth="12"
                            className="stroke-slate-700"
                        />
                        {percent > 0 ? (
                            <path
                                d="M 10 60 A 50 50 0 0 1 110 60"
                                fill="none"
                                strokeWidth="12"
                                pathLength={100}
                                strokeDasharray={`${percent} 100`}
                                className="stroke-blue-400"
                            />
                        ) : null}
                    </svg>

                    <p className="mt-1 text-sm font-semibold text-white">Progress: {percent}%</p>
                    <p className="mt-1 text-xs text-slate-300">
                        Time left: {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                    </p>
                    <p className="text-xs text-slate-300">
                        Story points done: {donePoints}/{totalPoints}
                    </p>
                </>
            )}
        </section>
    );
}