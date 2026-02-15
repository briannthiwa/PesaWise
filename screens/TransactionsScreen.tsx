import React, { useState } from 'react';
import { Transaction, UserProfile } from '../types';
import { TransactionCard } from '../components/TransactionCard';
import { parseSMS } from '../services/smsParser';
import { PlusCircle, X, Lock } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  userProfile: UserProfile;
  onAddTransaction: (t: Transaction) => void;
  onNavigateToPremium: () => void;
}

export const TransactionsScreen: React.FC<Props> = ({ transactions, userProfile, onAddTransaction, onNavigateToPremium }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [smsInput, setSmsInput] = useState('');
  const [error, setError] = useState('');

  const isPremium = userProfile.subscriptionStatus === 'PREMIUM';
  
  // Free users only see last 5 transactions
  const displayTransactions = isPremium ? transactions : transactions.slice(0, 5);
  const hiddenCount = Math.max(0, transactions.length - 5);

  const handleSimulateSMS = () => {
    const tx = parseSMS(smsInput);
    if (tx) {
        onAddTransaction(tx);
        setSmsInput('');
        setIsModalOpen(false);
        setError('');
    } else {
        setError('Could not parse SMS. Try standard M-Pesa format.');
    }
  };

  const fillTemplate = () => {
    setSmsInput('QB349Z11 Confirmed. Ksh300.00 sent to JAVA HOUSE for account COFFEE on 24/10/24 at 10:00 AM. New M-PESA balance is Ksh1,450.00.');
  };

  return (
    <div className="p-4 md:p-8 pb-24 h-full relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-gray-900">Transactions</h1>
        <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-bold shadow-md active:scale-95 hover:bg-green-700 transition-all"
        >
            <PlusCircle size={16} /> Simulate SMS
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayTransactions.length === 0 ? (
            <div className="col-span-full text-center text-gray-400 mt-20">
                <p>No SMS detected yet.</p>
            </div>
        ) : (
            displayTransactions.map(t => (
                <div key={t.id} className="h-full">
                    <TransactionCard transaction={t} />
                </div>
            ))
        )}
      </div>

      {/* Paywall for History */}
      {!isPremium && hiddenCount > 0 && (
          <div className="mt-8 p-6 bg-gray-50 border border-dashed border-gray-300 rounded-2xl text-center max-w-xl mx-auto">
              <div className="flex justify-center mb-2 text-gray-400">
                  <Lock size={24} />
              </div>
              <p className="font-bold text-gray-800 text-sm mb-1">{hiddenCount} older transactions hidden</p>
              <p className="text-xs text-gray-500 mb-4">Upgrade to Premium to view unlimited history and export reports.</p>
              <button 
                onClick={onNavigateToPremium}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-full text-xs font-bold shadow-lg transition-colors"
              >
                  Unlock All History
              </button>
          </div>
      )}

      {/* Simulation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-fade-in-up">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">Simulate Incoming SMS</h3>
                    <button onClick={() => setIsModalOpen(false)}><X className="text-gray-400 hover:text-gray-600"/></button>
                </div>
                <p className="text-xs text-gray-500 mb-4">
                    Paste an M-Pesa style message below to test the parsing engine.
                </p>
                <textarea
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none mb-2 bg-gray-50"
                    rows={4}
                    placeholder="Paste SMS here..."
                    value={smsInput}
                    onChange={(e) => setSmsInput(e.target.value)}
                />
                {error && <p className="text-red-500 text-xs mb-2">{error}</p>}
                
                <div className="flex gap-2">
                    <button onClick={fillTemplate} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-xs font-bold hover:bg-gray-200">
                        Use Template
                    </button>
                    <button onClick={handleSimulateSMS} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700">
                        Process
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};