import React, { useState } from 'react';
import { UserProfile, Transaction } from '../types';
import { generateSavingsPlan } from '../services/geminiService';
import { Target, Trophy, Lock, Plus, Edit2, Sparkles, Loader2, PiggyBank, ArrowRight, Zap } from 'lucide-react';
import { Confetti } from '../components/Confetti';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  userProfile: UserProfile;
  transactions: Transaction[];
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onAddTransaction: (t: Transaction) => void;
  onDeductCredit: () => void;
}

export const GoalsScreen: React.FC<Props> = ({ userProfile, transactions, onUpdateProfile, onAddTransaction, onDeductCredit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newGoal, setNewGoal] = useState(userProfile.savingsGoal.toString());
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const isPremium = userProfile.subscriptionStatus === 'PREMIUM';
  const hasCredits = isPremium || userProfile.aiCredits > 0;
  const progress = userProfile.savingsGoal > 0 
    ? Math.min((userProfile.currentSavings / userProfile.savingsGoal) * 100, 100) 
    : 0;

  const handleSaveGoal = () => {
    const goal = parseInt(newGoal);
    if (!isNaN(goal) && goal > 0) {
      onUpdateProfile({ savingsGoal: goal });
      setIsEditing(false);
    }
  };

  const handleDeposit = (amount: number) => {
    // 1. Calculate current balance
    const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const currentBalance = sorted.length > 0 ? sorted[0].balance : 0;
    
    if (currentBalance < amount) {
        alert("Insufficient balance in M-Pesa!");
        return;
    }

    // 2. Create Transaction
    const newTx: Transaction = {
        id: uuidv4(),
        rawMessage: `Manual Transfer. Ksh${amount} sent to SAVINGS.`,
        amount: amount,
        currency: 'Ksh',
        recipient: 'M-SHWARI SAVINGS',
        date: new Date().toISOString(),
        type: 'EXPENSE',
        category: 'Savings',
        balance: currentBalance - amount
    };
    onAddTransaction(newTx);

    // 3. Update Profile
    onUpdateProfile({ 
      currentSavings: userProfile.currentSavings + amount,
      streakDays: userProfile.streakDays + 1 
    });

    // 4. Celebrate
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
  };

  const handleGeneratePlan = async () => {
    if (!hasCredits) return;
    
    setLoadingAi(true);
    
    if(!isPremium) {
      onDeductCredit();
    }

    const plan = await generateSavingsPlan(userProfile, transactions);
    setAiPlan(plan);
    setLoadingAi(false);
  };

  return (
    <div className="p-4 md:p-8 pb-24 relative overflow-hidden min-h-full">
      {showConfetti && <Confetti />}

      <h1 className="text-2xl font-black text-gray-900 mb-6">Savings Goal</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
        {/* Main Goal Card */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 text-center relative flex flex-col justify-between">
            <button 
            onClick={() => setIsEditing(!isEditing)}
            className="absolute top-4 right-4 text-gray-400 hover:text-blue-600"
            >
            <Edit2 size={16} />
            </button>

            <div>
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target size={32} />
                </div>
                
                <h2 className="text-lg font-bold text-gray-800 mb-1">Weekly Challenge</h2>
                
                {isEditing ? (
                <div className="flex items-center justify-center gap-2 mb-4 animate-fade-in-up">
                    <span className="text-sm font-bold">Ksh</span>
                    <input 
                    type="number" 
                    className="border-b-2 border-blue-500 w-24 text-center font-bold text-gray-800 focus:outline-none"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    autoFocus
                    />
                    <button onClick={handleSaveGoal} className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs">Save</button>
                </div>
                ) : (
                <p className="text-gray-500 text-sm mb-6">Target: Ksh {userProfile.savingsGoal.toLocaleString()}</p>
                )}
                
                {userProfile.savingsGoal > 0 ? (
                    <div className="relative pt-1 mb-6">
                        <div className="flex mb-2 items-center justify-between">
                            <div>
                            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                                {Math.round(progress)}% Done
                            </span>
                            </div>
                            <div className="text-right">
                            <span className="text-xs font-semibold inline-block text-blue-600">
                                Ksh {userProfile.currentSavings} / {userProfile.savingsGoal}
                            </span>
                            </div>
                        </div>
                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-100">
                            <div style={{ width: `${progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-500"></div>
                        </div>
                    </div>
                ) : (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-xs text-gray-500 mb-2">No goal set yet.</p>
                        <button onClick={() => setIsEditing(true)} className="text-blue-600 text-xs font-bold flex items-center justify-center gap-1">
                            Set a Target <ArrowRight size={12}/>
                        </button>
                    </div>
                )}
            </div>

            {/* Quick Deposit Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-4">
                <button 
                    onClick={() => handleDeposit(50)}
                    className="flex items-center justify-center gap-2 bg-green-50 text-green-700 py-3 rounded-xl font-bold text-sm border border-green-100 active:bg-green-100 active:scale-95 transition-transform hover:bg-green-100"
                >
                    <Plus size={14}/> Save 50
                </button>
                <button 
                    onClick={() => handleDeposit(100)}
                    className="flex items-center justify-center gap-2 bg-green-50 text-green-700 py-3 rounded-xl font-bold text-sm border border-green-100 active:bg-green-100 active:scale-95 transition-transform hover:bg-green-100"
                >
                    <Plus size={14}/> Save 100
                </button>
            </div>
        </div>

        {/* AI Strategy & Streak Column */}
        <div className="flex flex-col gap-6">
            {/* AI Strategy Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1 relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Sparkles size={16} className="text-purple-500" /> AI Strategy
                    </h3>
                
                    {!aiPlan && (
                        <button 
                        onClick={handleGeneratePlan}
                        disabled={loadingAi || !hasCredits}
                        className={`text-xs font-bold px-3 py-1 rounded-full transition-colors ${hasCredits ? 'text-purple-600 border border-purple-200 hover:bg-purple-50' : 'text-gray-400 border border-gray-200 cursor-not-allowed'}`}
                        >
                        {loadingAi ? 'Thinking...' : 'Generate Plan'}
                        </button>
                    )}
                </div>

                {!isPremium && !aiPlan && hasCredits && (
                     <div className="mb-2 text-[10px] text-gray-400 flex items-center gap-1">
                         <Zap size={10} /> Uses 1 credit
                     </div>
                )}
                
                {loadingAi && (
                <div className="p-8 flex justify-center bg-white rounded-2xl">
                    <Loader2 className="animate-spin text-purple-500" />
                </div>
                )}

                {aiPlan && (
                <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap animate-fade-in-up relative shadow-sm h-full">
                    <button 
                        onClick={() => setAiPlan(null)} 
                        className="absolute top-2 right-2 text-purple-300 hover:text-purple-500"
                    >
                        <Edit2 size={12}/>
                    </button>
                    {aiPlan}
                </div>
                )}
                {!loadingAi && !aiPlan && (
                    <div className="text-center py-8 text-gray-400 text-sm">
                        {hasCredits 
                            ? 'Tap "Generate Plan" to get AI-powered savings advice.' 
                            : 'No AI credits remaining.'}
                    </div>
                )}
            </div>

            {/* Streak Section */}
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="bg-orange-500 text-white p-2 rounded-lg">
                        <Trophy size={20} />
                    </div>
                    <div>
                        <p className="font-bold text-gray-800">Current Streak</p>
                        <p className="text-xs text-orange-600">You're on fire! 🔥</p>
                    </div>
                </div>
                <div className="text-2xl font-black text-orange-600">
                    {userProfile.streakDays} <span className="text-sm font-medium text-orange-400">days</span>
                </div>
            </div>
        </div>

        {/* Locked Features */}
        <div className="space-y-4 opacity-70">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Coming Soon</h3>
            <div className="flex items-center p-4 bg-gray-100 rounded-xl border border-gray-200 shadow-sm">
                <Lock size={20} className="text-gray-400 mr-4" />
                <div>
                    <span className="text-gray-600 font-bold block">Group Savings (Chama)</span>
                    <span className="text-xs text-gray-500">Save with friends and family.</span>
                </div>
            </div>
            <div className="flex items-center p-4 bg-gray-100 rounded-xl border border-gray-200 shadow-sm">
                <PiggyBank size={20} className="text-gray-400 mr-4" />
                <div>
                    <span className="text-gray-600 font-bold block">Locked Savings Account</span>
                    <span className="text-xs text-gray-500">Earn higher interest on locked funds.</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};