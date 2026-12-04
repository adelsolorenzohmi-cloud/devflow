import React from 'react';

export type AlertVariant = 'error' | 'success';

const VARIANT_CLASSES: Record<AlertVariant, string> = {
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

interface AlertProps {
    children: React.ReactNode;
    variant?: AlertVariant;
    action?: React.ReactNode;
    className?: string;
}

export default function Alert({
    children,
    variant = 'error',
    action,
    className = '',
}: AlertProps) {
    return (
        <div
            role={variant === 'error' ? 'alert' : 'status'}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${VARIANT_CLASSES[variant]} ${className}`}
        >
            <span>{children}</span>
            {action}
        </div>
    );
}