'use client';

import React, { useEffect, useState } from 'react';
import KanbanColumn from '@/components/kanban/KanbanColumn';
import TaskFormModal from '@/components/kanban/TaskFormModal';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { InputField, SelectField } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import { filterTasks } from '@/lib/board-filters';
import { apiRequest, getErrorMessage } from '@/lib/client';
import type { SprintSummary, TaskItem, TaskStatus, UserSummary } from '@/types/devflow';

const COLUMNS: { status: TaskStatus; label: string }[] = [
    { status: 'TO_DO', label: 'To Do' },
    { status: 'IN_PROGRESS', label: 'In Progress' },
    { status: 'UNDER_REVIEW', label: 'Under Review' },
    { status: 'DONE', label: 'Done' },
];

interface Notice {
    variant: 'error' | 'success';
    message: string;
}

export default function KanbanBoardPage() {
    const [tasks, setTasks] = useState<TaskItem[]>([]);
    const [sprints, setSprints] = useState<SprintSummary[]>([]);
    const [users, setUsers] = useState<UserSummary[]>([]);
    const [search, setSearch] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('ALL');
    const [sprintFilter, setSprintFilter] = useState('ALL');
    const [editor, setEditor] = useState<{ task: TaskItem | null } | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [notice, setNotice] = useState<Notice | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const reload = () => setReloadKey((key) => key + 1);

    useEffect(() => {
        let isCancelled = false;

        async function loadBoard() {
            try {
                const [taskData, sprintData, userData] = await Promise.all([
                    apiRequest<TaskItem[]>('/api/tasks'),
                    apiRequest<SprintSummary[]>('/api/sprints'),
                    apiRequest<UserSummary[]>('/api/users'),
                ]);
                if (isCancelled) return;

                setTasks(taskData);
                setSprints(sprintData);
                setUsers(userData);
                setLoadError(null);
            } catch (error) {
                if (!isCancelled) setLoadError(getErrorMessage(error));
            } finally {
                if (!isCancelled) setLoading(false);
            }
        }

        void loadBoard();

        return () => {
            isCancelled = true;
        };
    }, [reloadKey]);

    const handleStatusChange = async (id: string, status: TaskStatus) => {
        setNotice(null);
        // Move the card right away, then save. Reloading afterwards keeps it accurate.
        setTasks((current) => current.map((task) => (task.id === id ? { ...task, status } : task)));

        try {
            await apiRequest<TaskItem>(`/api/tasks/${id}`, 'PATCH', { status });
        } catch (error) {
            setNotice({ variant: 'error', message: getErrorMessage(error) });
        } finally {
            reload();
        }
    };

    const handleDelete = async (task: TaskItem) => {
        if (!window.confirm(`Delete the task "${task.title}"?`)) return;
        setNotice(null);

        try {
            await apiRequest(`/api/tasks/${task.id}`, 'DELETE');
            setNotice({ variant: 'success', message: 'Task deleted.' });
            reload();
        } catch (error) {
            setNotice({ variant: 'error', message: getErrorMessage(error) });
        }
    };

    const tasksInSprint = tasks.filter((task) => {
        if (sprintFilter === 'ALL') return true;
        if (sprintFilter === 'BACKLOG') return !task.sprintId;
        return task.sprintId === sprintFilter;
    });

    const visibleTasks = filterTasks(
        tasksInSprint.map((task) => ({
            id: task.id,
            title: task.title,
            priority: task.priority,
            assignee: task.assignee?.name,
            item: task,
        })),
        { search, priority: priorityFilter }
    ).map((result) => result.item);

    const hasFilters = search !== '' || priorityFilter !== 'ALL' || sprintFilter !== 'ALL';

    const resetFilters = () => {
        setSearch('');
        setPriorityFilter('ALL');
        setSprintFilter('ALL');
    };

    const defaultSprintId =
        sprintFilter !== 'ALL' && sprintFilter !== 'BACKLOG' ? sprintFilter : '';

    return (
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
            <PageHeader
                title="Sprint Kanban Board"
                description="Drag cards between columns, or use the buttons on each card."
                actions={
                    <Button onClick={() => setEditor({ task: null })} disabled={loading}>
                        + Create Task
                    </Button>
                }
            />

            <Card className="mb-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <InputField
                        id="filter-search"
                        label="Search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Task title or assignee"
                    />
                    <SelectField
                        id="filter-priority"
                        label="Priority"
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="ALL">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </SelectField>
                    <SelectField
                        id="filter-sprint"
                        label="Sprint"
                        value={sprintFilter}
                        onChange={(e) => setSprintFilter(e.target.value)}
                    >
                        <option value="ALL">All Tasks &amp; Sprints</option>
                        <option value="BACKLOG">Backlog (No Sprint)</option>
                        {sprints.map((sprint) => (
                            <option key={sprint.id} value={sprint.id}>
                                {sprint.name}
                            </option>
                        ))}
                    </SelectField>
                </div>

                {hasFilters ? (
                    <Button variant="ghost" size="sm" onClick={resetFilters} className="mt-3">
                        Reset filters
                    </Button>
                ) : null}
            </Card>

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

            {loading ? (
                <Card>
                    <p role="status" className="py-8 text-center text-sm text-slate-600">
                        Loading tasks...
                    </p>
                </Card>
            ) : (
                <>
                    {hasFilters && visibleTasks.length === 0 ? (
                        <div className="mb-6">
                            <EmptyState title="No tasks match your filters" />
                        </div>
                    ) : null}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {COLUMNS.map((column) => (
                            <KanbanColumn
                                key={column.status}
                                status={column.status}
                                label={column.label}
                                tasks={visibleTasks.filter((task) => task.status === column.status)}
                                onStatusChange={handleStatusChange}
                                onEdit={(task) => setEditor({ task })}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                </>
            )}

            {editor ? (
                <TaskFormModal
                    task={editor.task}
                    sprints={sprints}
                    users={users}
                    defaultSprintId={defaultSprintId}
                    onClose={() => setEditor(null)}
                    onSaved={() => {
                        setNotice({
                            variant: 'success',
                            message: editor.task ? 'Task updated.' : 'Task created.',
                        });
                        reload();
                    }}
                />
            ) : null}
        </main>
    );
}