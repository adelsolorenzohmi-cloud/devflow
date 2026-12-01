'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage(null);

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            setErrorMessage('Please enter your email and password.');
            return;
        }

        setSubmitting(true);
        try {
            const result = await signIn('credentials', {
                email: trimmedEmail,
                password,
                redirect: false,
            });

            if (!result || result.error) {
                setErrorMessage('Invalid email or password.');
                return;
            }

            router.push('/dashboard');
            router.refresh();
        } catch {
            setErrorMessage('Something went wrong while logging in. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">Log in to DevFlow</h1>
            <p className="mt-1 text-sm text-slate-600">
                Enter your credentials to access your team workspace.
            </p>

            {errorMessage ? (
                <div
                    role="alert"
                    className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800"
                >
                    {errorMessage}
                </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                    <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-slate-700">
                        Email *
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                </div>

                <div>
                    <label
                        htmlFor="login-password"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Password *
                    </label>
                    <input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? 'Logging in...' : 'Log in'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="font-semibold text-blue-700 hover:underline">
                    Sign up
                </Link>
            </p>
        </div>
    );
}