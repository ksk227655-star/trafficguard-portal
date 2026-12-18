import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F6F8] p-4 text-center">
      <div className="p-3.5 bg-white rounded-full text-civic-800 mb-4 border border-slate-200 shadow-card">
        <AlertCircle size={36} />
      </div>
      <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight mb-2">
        Page Not Found
      </h1>
      <p className="text-slate-600 text-sm max-w-sm mb-6 leading-relaxed">
        The requested portal route could not be found or has been moved.
      </p>
      <Link to="/dashboard">
        <Button>Return to Portal</Button>
      </Link>
    </div>
  );
};

export default NotFound;
