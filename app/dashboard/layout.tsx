import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
    title: 'Sprint Dashboard',
    description:
        'Track sprint progress, completed tasks, and days remaining, and create new sprints for your team.',
    openGraph: {
        title: 'Sprint Dashboard | DevFlow',
        description:
            'Track sprint progress, completed tasks, and days remaining, and create new sprints for your team.',
    },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}