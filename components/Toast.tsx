import React, { useEffect } from 'react';
import { Bell, X } from 'lucide-react';

interface Props {
  message: string;
  onClose: () => void;
}

export const Toast: React.FC<Props> = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 left-4 right-4 z-[60] animate-fade-in-down flex justify-center pointer-events-none">
      <div className="bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-gray-700 pointer-events-auto max-w-sm w-full">
        <div className="bg-green-500 p-2 rounded-full shrink-0">
            <Bell size={16} />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-green-400 uppercase tracking-wider">SMS Detected</p>
            <p className="text-sm font-medium truncate">{message}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={16} />
        </button>
      </div>
    </div>
  );
};