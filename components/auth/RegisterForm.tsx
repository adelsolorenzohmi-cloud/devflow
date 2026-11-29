'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterForm() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage(null);

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
            setErrorMessage('Please fill in all required fields.');
            return;
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            setErrorMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: trimmedName,
                    email: trimmedEmail,
                    password,
                }),
            });

            const data = (await response.json()) as { error?: string };
            if (!response.ok) {
                setErrorMessage(data.error || 'Could not create your account. Please try again.');
                return;
            }

            const result = await signIn('credentials', {
                email: trimmedEmail,
                password,
                redirect: false,
            });

            if (!result || result.error) {
                router.push('/login');
                return;
            }

            router.push('/dashboard');
            router.refresh();
        } catch {
            setErrorMessage('Network error while creating your account. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">Create your DevFlow account</h1>
            <p className="mt-1 text-sm text-slate-600">
                Sign up to start tracking sprints and tasks with your team.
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
                    <label
                        htmlFor="register-name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Full Name *
                    </label>
                    <input
                        id="register-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="Jane Developer"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                </div>

                <div>
                    <label
                        htmlFor="register-email"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Email *
                    </label>
                    <input
                        id="register-email"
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
                        htmlFor="register-password"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Password * (min. {MIN_PASSWORD_LENGTH} characters)
                    </label>
                    <input
                        id="register-password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                </div>

                <div>
                    <label
                        htmlFor="register-confirm-password"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Confirm Password *
                    </label>
                    <input
                        id="register-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? 'Creating account...' : 'Create account'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-blue-700 hover:underline">
                    Log in
                </Link>
            </p>
        </div>
    );
}