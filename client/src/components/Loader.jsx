import React from 'react';

const Loader = ({ size = 'md', label }) => {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex flex-col justify-center items-center gap-2.5 py-4">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-civic-800 border-t-transparent`}
      ></div>
      {label && <span className="text-xs text-slate-500 font-medium">{label}</span>}
    </div>
  );
};

export default Loader;
