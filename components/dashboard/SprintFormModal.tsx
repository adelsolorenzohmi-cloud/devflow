'use client';

import React, { useState } from 'react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { InputField, SelectField } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import { apiRequest, getErrorMessage, toDateInputValue } from '@/lib/client';
import type { SprintStatus, SprintSummary } from '@/types/devflow';

interface SprintFormModalProps {
    /** The sprint being edited, or null to create a new one. */
    sprint: SprintSummary | null;
    onClose: () => void;
    onSaved: () => void;
}

export default function SprintFormModal({ sprint, onClose, onSaved }: SprintFormModalProps) {
    const [name, setName] = useState(sprint?.name ?? '');
    const [startDate, setStartDate] = useState(sprint ? toDateInputValue(sprint.startDate) : '');
    const [endDate, setEndDate] = useState(sprint ? toDateInputValue(sprint.endDate) : '');
    const [status, setStatus] = useState<SprintStatus>(
        (sprint?.status as SprintStatus | undefined) ?? 'Active'
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        if (!name.trim() || !startDate || !endDate) {
            setErrorMessage('Please provide a sprint name, start date, and end date.');
            return;
        }

        if (endDate < startDate) {
            setErrorMessage('End date must be on or after the start date.');
            return;
        }

        setSubmitting(true);
        try {
            await apiRequest<SprintSummary>(
                sprint ? `/api/sprints/${sprint.id}` : '/api/sprints',
                sprint ? 'PATCH' : 'POST',
                { name: name.trim(), startDate, endDate, status }
            );
            onSaved();
            onClose();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
            setSubmitting(false);
        }
    };

    return (
        <Modal title={sprint ? 'Edit Sprint' : 'Create New Sprint'} onClose={onClose}>
            {errorMessage ? <Alert className="mb-4">{errorMessage}</Alert> : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <InputField
                    id="sprint-name"
                    label="Sprint Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sprint 2 - Core Board"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField
                        id="sprint-start"
                        label="Start Date"
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <InputField
                        id="sprint-end"
                        label="End Date"
                        type="date"
                        required
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>

                <SelectField
                    id="sprint-status"
                    label="Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SprintStatus)}
                >
                    <option value="Planned">Planned</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                </SelectField>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="ghost" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                        {submitting ? 'Saving...' : sprint ? 'Save Changes' : 'Create Sprint'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}