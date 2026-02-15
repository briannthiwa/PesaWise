import React from 'react';
import { Shield, MessageSquare, Smartphone } from 'lucide-react';

interface Props {
  onGrant: () => void;
}

export const PermissionOverlay: React.FC<Props> = ({ onGrant }) => {
  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col items-center justify-center p-6 text-center text-white">
      <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
        <Smartphone size={40} className="text-green-400" />
      </div>
      <h1 className="text-2xl font-black mb-2">Enable Auto-Tracking</h1>
      <p className="text-gray-300 mb-8 text-sm leading-relaxed max-w-xs">
        To act as your real-time coach, PesaWise needs to read your mobile money SMS messages.
      </p>

      <div className="bg-gray-800 p-4 rounded-xl w-full mb-8 text-left space-y-4 max-w-sm">
        <div className="flex gap-3">
            <MessageSquare className="text-green-400 shrink-0" size={20} />
            <div>
                <h3 className="font-bold text-sm">Instant Detection</h3>
                <p className="text-xs text-gray-400">Transactions are logged the moment they arrive.</p>
            </div>
        </div>
        <div className="flex gap-3">
            <Shield className="text-green-400 shrink-0" size={20} />
            <div>
                <h3 className="font-bold text-sm">100% Private</h3>
                <p className="text-xs text-gray-400">Data stays locally on this device. We don't see your PIN.</p>
            </div>
        </div>
      </div>

      <button
        onClick={onGrant}
        className="w-full max-w-sm bg-green-600 hover:bg-green-500 text-white py-4 rounded-xl font-bold shadow-lg transform transition active:scale-95"
      >
        Allow SMS Access
      </button>
      <p className="mt-4 text-[10px] text-gray-500">Android Permission Request System</p>
    </div>
  );
};