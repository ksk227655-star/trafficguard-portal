import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  hint,
  required = false,
  className = '',
  placeholder = 'Select an option',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full bg-white border ${
          error ? 'border-red-400 focus:ring-red-500' : 'border-slate-300 focus:ring-civic-700 focus:border-civic-700'
        } text-slate-900 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 transition-colors`}
        {...props}
      >
        {placeholder !== null && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Select;
