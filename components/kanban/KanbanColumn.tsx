'use client';

import React, { useState } from 'react';
import KanbanCard from '@/components/kanban/KanbanCard';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import type { TaskItem, TaskStatus } from '@/types/devflow';

interface KanbanColumnProps {
    status: TaskStatus;
    label: string;
    tasks: TaskItem[];
    onStatusChange: (id: string, status: TaskStatus) => void;
    onEdit: (task: TaskItem) => void;
    onDelete: (task: TaskItem) => void;
}

export default function KanbanColumn({
    status,
    label,
    tasks,
    onStatusChange,
    onEdit,
    onDelete,
}: KanbanColumnProps) {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDrop = (event: React.DragEvent<HTMLElement>) => {
        event.preventDefault();
        setIsDragOver(false);

        // Ignore cards already in this column, and anything dragged in that isn't a card.
        const id = event.dataTransfer.getData('text/plain');
        const isHere = tasks.some((task) => task.id === id);
        if (id && !isHere) onStatusChange(id, status);
    };

    return (
        <section
            aria-label={label}
            onDragOver={(event) => {
                event.preventDefault();
                setIsDragOver(true);
            }}
            onDragLeave={(event) => {
                // Moving between cards inside the column should not remove the highlight.
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setIsDragOver(false);
                }
            }}
            onDrop={handleDrop}
            className={`flex min-h-48 min-w-0 flex-col rounded-xl border p-4 transition-colors ${isDragOver ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-slate-100'
                }`}
        >
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                <h2 className="text-sm font-semibold text-slate-800">{label}</h2>
                <Badge>{tasks.length}</Badge>
            </div>

            <div className="flex-1 space-y-3">
                {tasks.length === 0 ? (
                    <EmptyState title="No tasks" description="Drag a card here." />
                ) : (
                    tasks.map((task) => (
                        <KanbanCard
                            key={task.id}
                            task={task}
                            onStatusChange={onStatusChange}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </div>
        </section>
    );
}