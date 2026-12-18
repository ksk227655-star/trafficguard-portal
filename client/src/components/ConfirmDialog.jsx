import React from 'react';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  isOpen,
  title = 'Confirm action',
  message = 'Please review before continuing.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white rounded-xl overflow-hidden shadow-panel border border-slate-200 p-6">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200">
            <AlertTriangle size={20} />
          </div>
          <h3 className="text-base font-bold text-slate-900 font-display">{title}</h3>
        </div>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">{message}</p>
        <div className="flex justify-end space-x-2.5">
          <Button variant="outline" onClick={onCancel} size="sm">
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} size="sm">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
