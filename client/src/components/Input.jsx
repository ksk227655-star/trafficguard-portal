import React from 'react';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  className = '',
  inputClassName = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full bg-white border ${
          error ? 'border-red-400 focus:ring-red-500' : 'border-slate-300 focus:ring-civic-700 focus:border-civic-700'
        } text-slate-900 placeholder-slate-400 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 transition-colors ${inputClassName}`}
        {...props}
      />
      {hint && !error && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Input;
