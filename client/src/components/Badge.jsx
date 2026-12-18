import React from 'react';

const Badge = ({ children, variant = 'secondary', dot = false, className = '' }) => {
  const variants = {
    primary: 'bg-civic-50 text-civic-800 border border-civic-200',
    secondary: 'bg-slate-100 text-slate-700 border border-slate-200',
    success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    danger: 'bg-red-50 text-red-800 border border-red-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    info: 'bg-sky-50 text-sky-800 border border-sky-200',
  };

  const dotColors = {
    primary: 'bg-civic-700',
    secondary: 'bg-slate-500',
    success: 'bg-emerald-600',
    danger: 'bg-red-600',
    warning: 'bg-amber-600',
    info: 'bg-sky-600',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium tracking-tight whitespace-nowrap ${variants[variant] || variants.secondary} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[variant] || dotColors.secondary}`}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;
