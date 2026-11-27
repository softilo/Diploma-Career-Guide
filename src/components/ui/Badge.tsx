import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'purple' | 'slate' | 'green' | 'amber' | 'red' | 'blue';
}

export function Badge({ children, className, variant = 'purple', ...props }: BadgeProps) {
  const variants = {
    purple: 'bg-purple-50 text-purple-800 border-purple-200/90',
    slate: 'bg-slate-100 text-slate-700 border-slate-200/90',
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/90',
    red: 'bg-red-50 text-red-800 border-red-200/90',
    blue: 'bg-blue-50 text-blue-800 border-blue-200/90',
  };

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border leading-snug',
          variants[variant],
          className,
        ),
      )}
      {...props}
    >
      {children}
    </span>
  );
}
