import React from 'react';

type CardProps = React.ComponentPropsWithoutRef<'div'>;

export default function Card({ className = '', ...props }: CardProps) {
    return (
        <div
            className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
            {...props}
        />
    );
}