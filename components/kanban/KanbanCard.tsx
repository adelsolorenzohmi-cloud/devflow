'use client';

import React from 'react';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import type { TaskItem, TaskPriority, TaskStatus } from '@/types/devflow';

const PRIORITY_TONES: Record<TaskPriority, BadgeTone> = {
    High: 'red',
    Medium: 'amber',
    Low: 'green',
};

const NEXT_STATUS: Record<TaskStatus, { status: TaskStatus; label: string }> = {
    TO_DO: { status: 'IN_PROGRESS', label: 'Start →' },
    IN_PROGRESS: { status: 'UNDER_REVIEW', label: 'Send to review →' },
    UNDER_REVIEW: { status: 'DONE', label: 'Mark done →' },
    DONE: { status: 'TO_DO', label: 'Reopen ↺' },
};

interface KanbanCardProps {
    task: TaskItem;
    onStatusChange: (id: string, status: TaskStatus) => void;
    onEdit: (task: TaskItem) => void;
    onDelete: (task: TaskItem) => void;
}

export default function KanbanCard({ task, onStatusChange, onEdit, onDelete }: KanbanCardProps) {
    const next = NEXT_STATUS[task.status];

    return (
        <article
            draggable
            onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', task.id);
                event.dataTransfer.effectAllowed = 'move';
            }}
            className="cursor-grab rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
        >
            <Badge tone={PRIORITY_TONES[task.priority]}>{task.priority}</Badge>

            <h3 className="mt-2 text-sm font-semibold break-words text-slate-900">{task.title}</h3>

            {task.description ? (
                <p className="mt-1 line-clamp-2 text-xs break-words text-slate-600">{task.description}</p>
            ) : null}

            <dl className="mt-3 space-y-1 text-xs text-slate-600">
                <div className="flex gap-1">
                    <dt className="font-semibold">Assignee:</dt>
                    <dd className="truncate">{task.assignee?.name ?? 'Unassigned'}</dd>
                </div>
                <div className="flex gap-1">
                    <dt className="font-semibold">Sprint:</dt>
                    <dd className="truncate">{task.sprint?.name ?? 'Backlog'}</dd>
                </div>
            </dl>

            <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onStatusChange(task.id, next.status)}
                >
                    {next.label}
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit task ${task.title}`}
                >
                    Edit
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(task)}
                    aria-label={`Delete task ${task.title}`}
                >
                    Delete
                </Button>
            </div>
        </article>
    );
}