import React from 'react';
import { AppNotification } from '../types';
import { X, Bell, CheckCircle, Info } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onClear: () => void;
}

export const NotificationDrawer: React.FC<Props> = ({ isOpen, onClose, notifications, onClear }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-gray-900/50 backdrop-blur-sm transition-opacity">
        <div 
            className="flex-1" 
            onClick={onClose}
        />
        <div className="bg-white rounded-t-3xl h-[70vh] w-full max-w-md mx-auto flex flex-col shadow-2xl animate-fade-in-up">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Bell className="text-gray-800" size={20} />
                    <h2 className="font-bold text-lg">Notifications</h2>
                    <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{notifications.length}</span>
                </div>
                <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
                    <X size={16} />
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                {notifications.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center">
                        <Bell size={48} className="mb-4 opacity-20" />
                        <p className="text-sm">No new alerts.</p>
                        <p className="text-xs">We'll notify you when money moves.</p>
                    </div>
                ) : (
                    notifications.map(n => (
                        <div key={n.id} className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex gap-3 relative overflow-hidden">
                            {!n.read && <div className="absolute top-3 right-3 w-2 h-2 bg-blue-500 rounded-full"></div>}
                            <div className={`mt-1 p-2 rounded-full ${
                                n.type === 'GOAL' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                                {n.type === 'GOAL' ? <CheckCircle size={16}/> : <Info size={16}/>}
                            </div>
                            <div>
                                <h4 className="font-bold text-sm text-gray-900">{n.title}</h4>
                                <p className="text-xs text-gray-600 leading-tight mb-1">{n.message}</p>
                                <p className="text-[10px] text-gray-400">{new Date(n.timestamp).toLocaleTimeString()}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {notifications.length > 0 && (
                <div className="p-4 border-t border-gray-100">
                    <button 
                        onClick={onClear}
                        className="w-full py-3 text-sm font-bold text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                        Clear All
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};