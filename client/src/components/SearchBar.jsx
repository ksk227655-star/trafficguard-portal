import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search by plate, ID, or location...',
  onSearch,
  className = '',
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="absolute left-3 pointer-events-none text-slate-400">
        <Search size={16} />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white border border-slate-300 focus:border-civic-700 focus:ring-2 focus:ring-civic-700/20 rounded-lg pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
      />
    </form>
  );
};

export default SearchBar;
