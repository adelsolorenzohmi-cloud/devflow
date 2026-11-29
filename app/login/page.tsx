import type { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
    title: 'Log in',
    description: 'Log in to your DevFlow workspace to manage sprints and tasks.',
    openGraph: {
        title: 'Log in | DevFlow',
        description: 'Log in to your DevFlow workspace to manage sprints and tasks.',
    },
};

export default function LoginPage() {
    return (
        <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
            <LoginForm />
        </main>
    );
}