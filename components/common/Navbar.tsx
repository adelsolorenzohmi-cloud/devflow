'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import Button, { buttonClasses } from '@/components/ui/Button';

interface NavItem {
    href: string;
    label: string;
}

const NAV_ITEMS: NavItem[] = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/dashboard/board', label: 'Kanban Board' },
    { href: '/dashboard/team', label: 'Team' },
];

export default function Navbar() {
    const pathname = usePathname();
    const { data: session, status } = useSession();

    const isAuthenticated = status === 'authenticated' && Boolean(session?.user);

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-sm font-bold text-white"
                    >
                        DF
                    </span>
                    <span className="text-lg font-bold tracking-tight text-slate-900">DevFlow</span>
                </Link>

                <nav
                    aria-label="Primary Navigation"
                    className="order-last flex w-full flex-wrap justify-center gap-1 md:order-none md:w-auto"
                >
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                                    ? 'bg-blue-50 text-blue-800'
                                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    {status === 'loading' ? (
                        <span className="h-8 w-20 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
                    ) : isAuthenticated ? (
                        <>
                            <span className="hidden max-w-40 truncate text-sm font-medium text-slate-700 sm:inline">
                                {session?.user?.name ?? session?.user?.email}
                            </span>
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => void signOut({ redirectTo: '/login' })}
                            >
                                Log out
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
                                Log in
                            </Link>
                            <Link href="/register" className={buttonClasses({ size: 'sm' })}>
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}