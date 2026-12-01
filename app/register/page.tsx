import type { Metadata } from 'next';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
    title: 'Sign up',
    description: 'Create a free DevFlow account to start managing sprints and tasks with your team.',
    openGraph: {
        title: 'Sign up | DevFlow',
        description:
            'Create a free DevFlow account to start managing sprints and tasks with your team.',
    },
};

export default function RegisterPage() {
    return (
        <main className="mx-auto flex w-full flex-1 items-center justify-center px-4 py-12">
            <RegisterForm />
        </main>
    );
}