import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';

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
    return (
        <div className="flex flex-1 flex-col lg:flex-row">
            <Suspense fallback={<div className="bg-slate-900 p-4 lg:w-60 lg:shrink-0" />}>
                <Sidebar />
            </Suspense>
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
    );
}