import React, { useState, useEffect } from 'react';
import { Transaction, AIReport, UserProfile } from '../types';
import { generateWeeklyReport, chatWithCoach } from '../services/geminiService';
import { Brain, Send, Loader2, ThumbsUp, AlertTriangle, Smile, Lock, Sparkles, Zap } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  userProfile: UserProfile;
  onNavigateToPremium: () => void;
  onDeductCredit: () => void;
}

export const CoachScreen: React.FC<Props> = ({ transactions, userProfile, onNavigateToPremium, onDeductCredit }) => {
  const [report, setReport] = useState<AIReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([
      {role: 'model', text: `Habari ${userProfile.name}! I'm PesaWise. I see your goal is ${userProfile.savingsGoal}. How can I help you reach it?`}
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const isPremium = userProfile.subscriptionStatus === 'PREMIUM';
  const hasCredits = isPremium || userProfile.aiCredits > 0;

  useEffect(() => {
    if (transactions.length > 0 && !report) {
      setLoading(true);
      generateWeeklyReport(transactions)
        .then(setReport)
        .finally(() => setLoading(false));
    }
  }, [transactions, report]);

  const handleSendChat = async () => {
      if(!hasCredits) {
          onNavigateToPremium();
          return;
      }
      if(!chatInput.trim()) return;

      const userMsg = chatInput;
      setChatInput('');
      
      // Deduct credit if free user
      if (!isPremium) {
        onDeductCredit();
      }

      setChatHistory(prev => [...prev, {role: 'user', text: userMsg}]);
      setChatLoading(true);

      const context = `User Name: ${userProfile.name}. Savings Goal: ${userProfile.savingsGoal}. Current Savings: ${userProfile.currentSavings}. Streak: ${userProfile.streakDays} days.`;

      const response = await chatWithCoach(chatHistory, userMsg, context);
      setChatHistory(prev => [...prev, {role: 'model', text: response}]);
      setChatLoading(false);
  };

  return (
    <div className="p-4 md:p-8 pb-24 h-full md:h-[calc(100vh-2rem)] flex flex-col md:flex-row md:gap-6">
      <div className="md:hidden flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
            <div className="bg-purple-100 p-2 rounded-full text-purple-600">
                <Brain size={24} />
            </div>
            <h1 className="text-2xl font-black text-gray-900">Coach</h1>
        </div>
        {!isPremium && (
             <div className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold border border-yellow-200">
                <Zap size={12} fill="currentColor"/> {userProfile.aiCredits} Credits
             </div>
        )}
      </div>

      {/* Left Column: Weekly Report */}
      <div className="md:w-1/3 flex flex-col h-full">
         <div className="hidden md:flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
                <div className="bg-purple-100 p-2 rounded-full text-purple-600">
                    <Brain size={24} />
                </div>
                <h1 className="text-2xl font-black text-gray-900">Coach</h1>
            </div>
         </div>

        <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-5 text-white shadow-lg mb-6 md:mb-0 md:flex-1 md:overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
                <h2 className="font-bold text-lg">Weekly Snapshot</h2>
                {loading ? <Loader2 className="animate-spin text-purple-200" /> : (
                    <div className="bg-white/20 p-1 rounded-full">
                        {report?.mood === 'happy' && <ThumbsUp size={16}/>}
                        {report?.mood === 'concerned' && <AlertTriangle size={16}/>}
                        {report?.mood === 'neutral' && <Smile size={16}/>}
                    </div>
                )}
            </div>
            
            {loading ? (
                <p className="text-purple-200 text-sm">Analyzing your SMS data...</p>
            ) : report ? (
                <div className="space-y-4">
                    <div className="flex justify-between items-end border-b border-white/10 pb-4">
                        <div>
                            <p className="text-purple-200 text-xs uppercase">Total Spent</p>
                            <p className="text-2xl font-black">Ksh {report.weeklySpend.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-purple-200 text-xs uppercase">Top Category</p>
                            <p className="text-lg font-bold text-yellow-300">{report.topCategory}</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium leading-relaxed bg-white/10 p-3 rounded-lg border border-white/5">
                            "{report.insight}"
                        </p>
                    </div>
                    <div className="bg-green-500/20 p-3 rounded-lg border border-green-500/30 flex items-center justify-between">
                        <span className="text-sm">💡 Suggestion: Save </span>
                        <span className="font-black text-green-300">Ksh {report.savingsSuggestion}</span>
                    </div>
                </div>
            ) : (
                <p>No enough data yet.</p>
            )}
        </div>
      </div>

      {/* Right Column: Chat Interface */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative h-[500px] md:h-full">
        {!hasCredits && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-purple-100 p-4 rounded-full mb-4">
                    <Lock size={32} className="text-purple-600" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Out of Credits</h3>
                <p className="text-sm text-gray-500 mb-6">Upgrade to Premium for unlimited AI coaching.</p>
                <button 
                    onClick={onNavigateToPremium}
                    className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 animate-bounce hover:bg-purple-700"
                >
                    <Sparkles size={16} /> Upgrade for Ksh 250
                </button>
            </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar bg-gray-50/50">
            {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                        msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-br-none shadow-sm' 
                        : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none shadow-sm'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {chatLoading && (
                 <div className="flex justify-start">
                    <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-bl-none shadow-sm">
                        <Loader2 className="animate-spin text-gray-400" size={16} />
                    </div>
                 </div>
            )}
        </div>
        <div className="p-3 border-t border-gray-100 flex flex-col gap-2 bg-white">
            {!isPremium && hasCredits && (
                <div className="text-[10px] text-center text-gray-400 flex items-center justify-center gap-1">
                    <Zap size={10} /> 1 credit will be used
                </div>
            )}
            <div className="flex gap-2">
                <input 
                    type="text" 
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all"
                    placeholder={hasCredits ? "Ask about saving..." : "Upgrade to chat"}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    disabled={!hasCredits}
                />
                <button 
                    onClick={handleSendChat}
                    disabled={!chatInput.trim() || chatLoading || !hasCredits}
                    className="w-10 h-10 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center text-white disabled:opacity-50 transition-colors"
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};