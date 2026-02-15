import React, { useMemo, useState } from 'react';
import { Transaction, UserProfile, Screen } from '../types';
import { TransactionCard } from '../components/TransactionCard';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp, Wallet, Bell, Crown, ChevronRight, Users, Copy, Check } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  userProfile: UserProfile;
  onOpenNotifications: () => void;
  notificationCount: number;
  onNavigateToPremium: () => void;
  onNavigate: (screen: Screen) => void;
}

const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#8B5CF6'];

export const HomeScreen: React.FC<Props> = ({ transactions, userProfile, onOpenNotifications, notificationCount, onNavigateToPremium, onNavigate }) => {
  const [copied, setCopied] = useState(false);

  const balance = useMemo(() => {
    // Sort by date desc
    const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return sorted.length > 0 ? sorted[0].balance : 0;
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 3);
  const isPremium = userProfile.subscriptionStatus === 'PREMIUM';

  const spendingByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.forEach(t => {
        if(t.type === 'EXPENSE') {
            data[t.category] = (data[t.category] || 0) + t.amount;
        }
    });
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  }, [transactions]);

  const handleCopyCode = () => {
    try {
        navigator.clipboard.writeText(userProfile.referralCode);
    } catch(e) {
        // Ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-0 md:grid md:grid-cols-12 md:gap-6 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex justify-between items-center md:col-span-12 md:mb-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Habari, {userProfile.name} 👋</h1>
          <p className="text-xs md:text-sm text-gray-500">Let's save some cash today.</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={onOpenNotifications}
                className="relative w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm active:bg-gray-50 hover:bg-gray-50 transition-colors"
            >
                <Bell size={18} className="text-gray-600" />
                {notificationCount > 0 && (
                    <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
                )}
            </button>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${isPremium ? 'bg-indigo-600' : 'bg-green-600'}`}>
                {isPremium ? <Crown size={18} className="text-yellow-400" /> : userProfile.name[0]}
            </div>
        </div>
      </div>

      {/* Upgrade Banner (If Free) */}
      {!isPremium && (
          <div className="md:col-span-12">
            <button 
                onClick={onNavigateToPremium}
                className="w-full bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center justify-between group active:bg-indigo-100 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-200 p-1.5 rounded-lg text-indigo-700">
                        <Crown size={16} />
                    </div>
                    <div className="text-left">
                        <p className="font-bold text-sm text-indigo-900">Upgrade to Premium</p>
                        <p className="text-[10px] text-indigo-500">Unlocks Chat & Cloud Backup</p>
                    </div>
                </div>
                <ChevronRight size={16} className="text-indigo-400 group-hover:text-indigo-600" />
            </button>
          </div>
      )}

      {/* Main Balance Card */}
      <div className="md:col-span-6 lg:col-span-5 bg-gray-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500 opacity-10 rounded-full -mr-10 -mt-10"></div>
        <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Current Balance</p>
            <h2 className="text-4xl font-black mb-4">Ksh {balance.toLocaleString()}</h2>
        </div>
        <div className="flex gap-4">
            <div className="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
                <TrendingDown size={14} className="text-red-400"/>
                <span className="text-xs text-red-100">Spent: 2.1k</span>
            </div>
             <div className="flex items-center gap-1 bg-gray-800 px-3 py-1 rounded-full">
                <TrendingUp size={14} className="text-green-400"/>
                <span className="text-xs text-green-100">Saved: {userProfile.currentSavings}</span>
            </div>
        </div>
      </div>

      {/* Spending Chart */}
      <div className="md:col-span-6 lg:col-span-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Wallet size={16} className="text-blue-500"/> Where did it go?
        </h3>
        <div className="h-48 w-full flex items-center flex-1">
            <div className="flex-1 h-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                        data={spendingByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                        >
                        {spendingByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex flex-col justify-center space-y-1 ml-4 w-24 shrink-0">
                {spendingByCategory.slice(0,4).map((cat, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                        <span className="truncate">{cat.name}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Referral Card */}
      <div className="md:col-span-12 lg:col-span-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden flex flex-col justify-center">
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4 text-white">
            <Users size={100} />
        </div>
        <h3 className="font-bold text-lg mb-1 relative z-10">Invite & Earn</h3>
        <p className="text-pink-100 text-xs mb-4 max-w-[80%] relative z-10">
            Get 1 week of Premium for every friend who joins.
        </p>
        <div className="bg-white/20 backdrop-blur-md rounded-xl p-1 flex items-center justify-between pl-4 border border-white/30 relative z-10">
            <span className="font-mono font-bold tracking-widest">{userProfile.referralCode}</span>
            <button
                onClick={handleCopyCode}
                className="bg-white text-pink-600 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm active:scale-95 transition-all hover:bg-pink-50"
            >
                {copied ? <><Check size={14}/> Copied</> : <><Copy size={14}/> Copy</>}
            </button>
        </div>
      </div>

      {/* Recent Txns */}
      <div className="md:col-span-12">
        <div className="flex justify-between items-end mb-3">
            <h3 className="font-bold text-gray-800">Recent SMS</h3>
            <button 
                onClick={() => onNavigate(Screen.TRANSACTIONS)}
                className="text-xs text-green-600 font-bold hover:text-green-700 active:scale-95 transition-transform"
            >
                View All
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentTransactions.map(t => (
                <div key={t.id} className="h-full">
                    <TransactionCard transaction={t} />
                </div>
            ))}
        </div>
      </div>

    </div>
  );
};