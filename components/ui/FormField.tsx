import React from 'react';

const CONTROL_CLASSES =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-2 focus:outline-blue-700 disabled:opacity-60';

interface FieldProps {
    id: string;
    label: string;
    required?: boolean;
    children: React.ReactNode;
}

function Field({ id, label, required, children }: FieldProps) {
    return (
        <div>
            <label htmlFor={id} className="mb-1 block text-xs font-semibold text-slate-700">
                {label}
                {required ? <span aria-hidden="true"> *</span> : null}
            </label>
            {children}
        </div>
    );
}

type InputFieldProps = React.ComponentPropsWithoutRef<'input'> & {
    id: string;
    label: string;
};

export function InputField({ id, label, required, ...props }: InputFieldProps) {
    return (
        <Field id={id} label={label} required={required}>
            <input id={id} required={required} className={CONTROL_CLASSES} {...props} />
        </Field>
    );
}

type SelectFieldProps = React.ComponentPropsWithoutRef<'select'> & {
    id: string;
    label: string;
};

export function SelectField({ id, label, required, children, ...props }: SelectFieldProps) {
    return (
        <Field id={id} label={label} required={required}>
            <select id={id} required={required} className={CONTROL_CLASSES} {...props}>
                {children}
            </select>
        </Field>
    );
}

type TextareaFieldProps = React.ComponentPropsWithoutRef<'textarea'> & {
    id: string;
    label: string;
};

export function TextareaField({ id, label, required, ...props }: TextareaFieldProps) {
    return (
        <Field id={id} label={label} required={required}>
            <textarea id={id} required={required} className={CONTROL_CLASSES} {...props} />
        </Field>
    );
}