import React from 'react';

export type BadgeTone = 'blue' | 'green' | 'amber' | 'red' | 'slate';

const TONE_CLASSES: Record<BadgeTone, string> = {
    blue: 'border-blue-200 bg-blue-50 text-blue-800',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-900',
    red: 'border-rose-200 bg-rose-50 text-rose-800',
    slate: 'border-slate-200 bg-slate-100 text-slate-700',
};

interface BadgeProps {
    children: React.ReactNode;
    tone?: BadgeTone;
}

export default function Badge({ children, tone = 'slate' }: BadgeProps) {
    return (
        <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
        >
            {children}
        </span>
    );
}