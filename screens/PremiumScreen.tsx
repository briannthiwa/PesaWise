import React, { useState } from 'react';
import { Check, X, Crown, Shield, Zap, History, MessageSquare, Loader2 } from 'lucide-react';
import { Confetti } from '../components/Confetti';

interface Props {
  onUpgrade: () => void;
  onClose: () => void;
}

export const PremiumScreen: React.FC<Props> = ({ onUpgrade, onClose }) => {
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        onUpgrade();
      }, 2000);
    }, 2000);
  };

  if (success) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-900 to-purple-900 text-white relative overflow-hidden">
        <Confetti />
        <div className="bg-green-500 rounded-full p-4 mb-6 animate-fade-in-up">
            <Check size={48} className="text-white" />
        </div>
        <h2 className="text-3xl font-black mb-2 animate-fade-in-up">Welcome to Pro!</h2>
        <p className="text-purple-200 text-center animate-fade-in-up">Your financial future just got brighter.</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-white flex flex-col relative">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white z-20 transition-colors"
      >
        <X size={20} />
      </button>

      {/* Header */}
      <div className="bg-indigo-900 text-white p-8 pt-12 text-center rounded-b-[40px] shadow-xl shrink-0">
        <div className="inline-block bg-yellow-400 p-3 rounded-2xl mb-4 shadow-lg transform rotate-3">
            <Crown size={32} className="text-indigo-900" />
        </div>
        <h1 className="text-3xl font-black mb-2">PesaWise Premium</h1>
        <p className="text-indigo-200 text-sm">Unlock the full power of AI Coaching.</p>
      </div>

      {/* Pricing Card */}
      <div className="px-6 -mt-8 mb-4 shrink-0">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 text-center">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Launch Price</p>
            <div className="flex justify-center items-end gap-1 text-indigo-900 mb-4">
                <span className="text-xl font-bold mb-1">Ksh</span>
                <span className="text-5xl font-black tracking-tighter">250</span>
                <span className="text-gray-400 font-medium mb-1">/ mo</span>
            </div>
            <p className="text-xs text-gray-400">Cancel anytime. Invest in yourself.</p>
        </div>
      </div>

      {/* Comparison */}
      <div className="flex-1 overflow-y-auto px-6 space-y-4 pb-24 md:pb-6 no-scrollbar">
        <div className="space-y-4">
            <FeatureRow 
                icon={<History className="text-indigo-500"/>}
                title="Unlimited History"
                desc="See transactions older than 7 days."
                isFree={false}
            />
            <FeatureRow 
                icon={<MessageSquare className="text-pink-500"/>}
                title="Chat with AI Coach"
                desc="Ask unlimited questions about your money."
                isFree={false}
            />
            <FeatureRow 
                icon={<Shield className="text-green-500"/>}
                title="Cloud Backup"
                desc="Never lose your data if you lose your phone."
                isFree={false}
            />
             <FeatureRow 
                icon={<Zap className="text-yellow-500"/>}
                title="Auto-Tracking"
                desc="We detect SMS instantly."
                isFree={true}
            />
        </div>
      </div>

      {/* CTA */}
      <div className="p-6 bg-white border-t border-gray-100 shrink-0">
        <button 
            onClick={handlePay}
            disabled={processing}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
            {processing ? <Loader2 className="animate-spin" /> : 'Upgrade Now'}
        </button>
        <p className="text-[10px] text-center text-gray-400 mt-3">
            Secure payment via M-Pesa.
        </p>
      </div>
    </div>
  );
};

const FeatureRow = ({ icon, title, desc, isFree }: { icon: any, title: string, desc: string, isFree: boolean }) => (
    <div className="flex items-center gap-4">
        <div className="bg-gray-50 p-2 rounded-lg shrink-0">
            {icon}
        </div>
        <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-sm">{title}</h3>
            <p className="text-xs text-gray-500 leading-tight">{desc}</p>
        </div>
        {isFree ? (
             <div className="bg-gray-100 px-2 py-1 rounded text-[10px] font-bold text-gray-500">FREE</div>
        ) : (
             <div className="bg-indigo-100 px-2 py-1 rounded text-[10px] font-bold text-indigo-600">PRO</div>
        )}
    </div>
);