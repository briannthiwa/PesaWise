import React from 'react';
import { UserProfile } from '../types';
import { User, CreditCard, Shield, LogOut, FileText, ChevronRight, Zap, Crown, Smartphone } from 'lucide-react';

interface Props {
  userProfile: UserProfile;
  onNavigateToPremium: () => void;
  onNavigateToBlueprint: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<Props> = ({ userProfile, onNavigateToPremium, onNavigateToBlueprint, onLogout }) => {
  const isPremium = userProfile.subscriptionStatus === 'PREMIUM';

  return (
    <div className="p-4 md:p-8 pb-24 space-y-6">
        <h1 className="text-2xl font-black text-gray-900 mb-6">My Profile</h1>

        {/* Profile Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-md ${isPremium ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-gray-400'}`}>
                {isPremium ? <Crown size={24} /> : userProfile.name[0]}
            </div>
            <div className="flex-1">
                <h2 className="text-lg font-bold text-gray-900">{userProfile.name}</h2>
                <p className="text-xs text-gray-500">{isPremium ? 'Premium Member' : 'Free Account'}</p>
            </div>
            {!isPremium && (
                <button 
                    onClick={onNavigateToPremium}
                    className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm hover:bg-indigo-700"
                >
                    Upgrade
                </button>
            )}
        </div>

        {/* AI Credits Card */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
            <div className="flex items-center gap-2 mb-2">
                <Zap size={20} className="text-yellow-400" fill="currentColor"/>
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-300">AI Credits</h3>
            </div>
            
            <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-black">
                    {isPremium ? '∞' : userProfile.aiCredits}
                </span>
                <span className="text-sm text-gray-400 mb-1">
                    {isPremium ? 'Unlimited Access' : 'remaining'}
                </span>
            </div>
            
            {!isPremium && (
                <div className="w-full bg-gray-700 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                        className="bg-yellow-400 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(userProfile.aiCredits / 5) * 100}%` }} // Assuming max free credits is 5 roughly
                    ></div>
                </div>
            )}
            
            {!isPremium && userProfile.aiCredits === 0 && (
                <p className="text-xs text-red-300 mt-3 font-bold">
                    You're out of credits! Upgrade to chat more.
                </p>
            )}
        </div>

        {/* Menu Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <MenuItem 
                icon={Smartphone} 
                label="App Settings" 
                subLabel="Notifications, Privacy"
                onClick={() => {}} 
            />
            <MenuItem 
                icon={FileText} 
                label="Engineering Blueprint" 
                subLabel="View Architecture & Roadmap"
                onClick={onNavigateToBlueprint} 
            />
             <MenuItem 
                icon={Shield} 
                label="Security" 
                subLabel="Change PIN"
                onClick={() => {}} 
            />
            <MenuItem 
                icon={CreditCard} 
                label="Subscription" 
                subLabel={isPremium ? 'Manage Premium' : 'View Plans'}
                onClick={onNavigateToPremium} 
            />
        </div>

        {/* Logout */}
        <button 
            onClick={onLogout}
            className="w-full bg-red-50 text-red-600 font-bold py-4 rounded-xl flex items-center justify-center gap-2 border border-red-100 hover:bg-red-100 transition-colors"
        >
            <LogOut size={18} /> Log Out / Lock App
        </button>

        <p className="text-center text-[10px] text-gray-400 mt-4">
            PesaWise v1.0.2 (Beta) • User ID: {userProfile.referralCode}
        </p>
    </div>
  );
};

const MenuItem = ({ icon: Icon, label, subLabel, onClick }: { icon: any, label: string, subLabel: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="w-full flex items-center gap-4 p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors text-left"
    >
        <div className="bg-gray-100 p-2 rounded-lg text-gray-600">
            <Icon size={20} />
        </div>
        <div className="flex-1">
            <h4 className="font-bold text-gray-900 text-sm">{label}</h4>
            <p className="text-xs text-gray-500">{subLabel}</p>
        </div>
        <ChevronRight size={16} className="text-gray-400" />
    </button>
);