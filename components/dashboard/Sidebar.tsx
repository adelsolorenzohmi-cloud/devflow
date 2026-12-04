'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SprintStatus from '@/components/dashboard/SprintStatus';

const SIDEBAR_ITEMS = [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/board', label: 'Kanban Board' },
    { href: '/dashboard/team', label: 'Team' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="bg-slate-900 p-4 lg:w-60 lg:shrink-0">
            <nav aria-label="Workspace" className="flex flex-wrap gap-1 lg:flex-col">
                {SIDEBAR_ITEMS.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? 'page' : undefined}
                            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${isActive ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'
                                }`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-6 hidden border-t border-slate-700 pt-6 lg:block">
                <SprintStatus />
            </div>
        </aside>
    );
}