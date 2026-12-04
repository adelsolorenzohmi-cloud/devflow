import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md';

const BASE_CLASSES =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: 'bg-blue-700 text-white shadow-sm hover:bg-blue-800',
    secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    danger: 'bg-rose-700 text-white shadow-sm hover:bg-rose-800',
    ghost: 'text-slate-700 hover:bg-slate-100',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
};

interface ButtonStyleOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
}

/** Same look as <Button>, for links that should appear as buttons. */
export function buttonClasses({
    variant = 'primary',
    size = 'md',
    className = '',
}: ButtonStyleOptions = {}): string {
    return [BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className]
        .filter(Boolean)
        .join(' ');
}

type ButtonProps = React.ComponentPropsWithoutRef<'button'> & ButtonStyleOptions;

export default function Button({
    variant,
    size,
    className,
    type = 'button',
    ...props
}: ButtonProps) {
    return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}