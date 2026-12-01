import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
    title: 'Kanban Board',
    description:
        'Manage tasks across To Do, In Progress, Under Review, and Done, and filter by priority or sprint.',
    openGraph: {
        title: 'Kanban Board | DevFlow',
        description:
            'Manage tasks across To Do, In Progress, Under Review, and Done, and filter by priority or sprint.',
    },
};

export default function BoardLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}