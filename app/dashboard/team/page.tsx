import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import { getSessionUser } from '@/lib/api';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
    title: 'Team',
    description: 'See your team members and the tasks assigned to each of them.',
};

async function TeamList() {
    const user = await getSessionUser();
    if (!user) redirect('/login');

    const members = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            tasks: { select: { status: true } },
        },
        orderBy: { name: 'asc' },
    });

    if (members.length === 0) {
        return <EmptyState title="No team members yet" />;
    }

    return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => {
                const done = member.tasks.filter((task) => task.status === 'DONE').length;
                const open = member.tasks.length - done;

                return (
                    <li key={member.id} className="min-w-0">
                        <Card className="h-full">
                            <h2 className="text-base font-semibold break-words text-slate-900">{member.name}</h2>
                            <p className="mb-3 text-sm break-all text-slate-600">{member.email}</p>
                            <Badge tone="blue">{member.role}</Badge>
                            <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-700">
                                {open} open · {done} done
                            </p>
                        </Card>
                    </li>
                );
            })}
        </ul>
    );
}

export default function TeamPage() {
    return (
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
            <PageHeader title="Team" description="Members of your workspace and their assigned tasks." />
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-slate-600">
                        Loading team...
                    </p>
                }
            >
                <TeamList />
            </Suspense>
        </main>
    );
}