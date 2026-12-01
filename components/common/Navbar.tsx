'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

interface NavItem {
    href: string;
    label: string;
}

const NAV_ITEMS: NavItem[] = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/dashboard/board', label: 'Kanban Board' },
];

export default function Navbar() {
    const pathname = usePathname();
    const { data: session, status } = useSession();

    const isAuthenticated = status === 'authenticated' && Boolean(session?.user);
    const isLoading = status === 'loading';

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
                        DF
                    </span>
                    <span className="text-lg font-bold tracking-tight text-slate-900">DevFlow</span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-4">
                    <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2">
                        {NAV_ITEMS.map((item) => {
                            const isActive =
                                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-4">
                        {isLoading ? (
                            <span className="h-8 w-20 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
                        ) : isAuthenticated ? (
                            <>
                                <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-700 sm:inline">
                                    {session?.user?.name ?? session?.user?.email}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => void signOut({ callbackUrl: '/login' })}
                                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                                >
                                    Log out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}