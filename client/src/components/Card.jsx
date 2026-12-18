import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, footer, noPadding = false }) => {
  return (
    <div className={`bg-white border border-slate-200/90 rounded-xl shadow-card overflow-hidden ${className}`}>
      {(title || subtitle || action) && (
        <div className="border-b border-slate-200/80 px-5 py-4 flex items-start justify-between gap-4 bg-slate-50/60">
          <div>
            {title && <h3 className="text-base font-semibold text-slate-900 font-display">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
      {footer && (
        <div className="border-t border-slate-200/80 px-5 py-3.5 bg-slate-50/50">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
