'use client';

import React, { useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { InputField, SelectField, TextareaField } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import { apiRequest, getErrorMessage } from '@/lib/client';
import type {
    SprintSummary,
    TaskItem,
    TaskPriority,
    TaskStatus,
    UserSummary,
} from '@/types/devflow';

const STORY_POINT_OPTIONS = [1, 2, 3, 5, 8, 13];

interface TaskFormModalProps {
    /** The task being edited, or null to create a new one. */
    task: TaskItem | null;
    sprints: SprintSummary[];
    users: UserSummary[];
    defaultSprintId?: string;
    onClose: () => void;
    onSaved: () => void;
}

export default function TaskFormModal({
    task,
    sprints,
    users,
    defaultSprintId = '',
    onClose,
    onSaved,
}: TaskFormModalProps) {
    const [title, setTitle] = useState(task?.title ?? '');
    const [description, setDescription] = useState(task?.description ?? '');
    const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'Medium');
    const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'TO_DO');
    const [storyPoints, setStoryPoints] = useState(task?.storyPoints ?? 1);
    const [sprintId, setSprintId] = useState(task ? (task.sprintId ?? '') : defaultSprintId);
    const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? '');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        if (!title.trim()) {
            setErrorMessage('Please enter a task title.');
            return;
        }

        setSubmitting(true);
        try {
            await apiRequest<TaskItem>(
                task ? `/api/tasks/${task.id}` : '/api/tasks',
                task ? 'PATCH' : 'POST',
                {
                    title: title.trim(),
                    description: description.trim() || null,
                    priority,
                    status,
                    storyPoints,
                    sprintId: sprintId || null,
                    assigneeId: assigneeId || null,
                }
            );
            onSaved();
            onClose();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
            setSubmitting(false);
        }
    };

    return (
        <Modal title={task ? 'Edit Task' : 'Create New Task'} onClose={onClose}>
            {errorMessage ? <Alert className="mb-4">{errorMessage}</Alert> : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <InputField
                    id="task-title"
                    label="Task Title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Build Kanban UI"
                />

                <TextareaField
                    id="task-description"
                    label="Description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Task details..."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <SelectField
                        id="task-priority"
                        label="Priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </SelectField>

                    <SelectField
                        id="task-status"
                        label="Status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    >
                        <option value="TO_DO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="DONE">Done</option>
                    </SelectField>

                    <SelectField
                        id="task-points"
                        label="Story Points"
                        value={storyPoints}
                        onChange={(e) => setStoryPoints(Number(e.target.value))}
                    >
                        {STORY_POINT_OPTIONS.map((points) => (
                            <option key={points} value={points}>
                                {points}
                            </option>
                        ))}
                    </SelectField>

                    <SelectField
                        id="task-sprint"
                        label="Sprint"
                        value={sprintId}
                        onChange={(e) => setSprintId(e.target.value)}
                    >
                        <option value="">No Sprint (Backlog)</option>
                        {sprints.map((sprint) => (
                            <option key={sprint.id} value={sprint.id}>
                                {sprint.name}
                            </option>
                        ))}
                    </SelectField>

                    <SelectField
                        id="task-assignee"
                        label="Assignee"
                        value={assigneeId}
                        onChange={(e) => setAssigneeId(e.target.value)}
                    >
                        <option value="">Unassigned</option>
                        {users.map((user) => (
                            <option key={user.id} value={user.id}>
                                {user.name}
                            </option>
                        ))}
                    </SelectField>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="ghost" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                        {submitting ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}