import React from 'react';
import { Home, List, Target, Brain, User } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const navItems = [
    { id: Screen.HOME, icon: Home, label: 'Home' },
    { id: Screen.TRANSACTIONS, icon: List, label: 'Txns' },
    { id: Screen.GOALS, icon: Target, label: 'Goals' },
    { id: Screen.COACH, icon: Brain, label: 'Coach' },
    { id: Screen.PROFILE, icon: User, label: 'Profile' },
  ];

  return (
    <>
      {/* Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe pt-2 px-4 flex justify-between items-center z-50 h-16 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center w-full space-y-1 ${
                isActive ? 'text-green-600' : 'text-gray-400'
              }`}
            >
              <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 flex-col z-50">
        <div className="p-6 border-b border-gray-100 mb-4">
            <h1 className="font-black text-xl text-indigo-900 flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
                    <span className="text-lg">P</span>
                </div>
                PesaWise
            </h1>
        </div>
        <div className="flex-1 px-4 space-y-2">
            {navItems.map((item) => {
                const isActive = currentScreen === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`flex items-center w-full px-4 py-3 rounded-xl transition-all ${
                            isActive ? 'bg-indigo-50 text-indigo-600 shadow-sm font-bold' : 'text-gray-500 hover:bg-gray-50 font-medium'
                        }`}
                    >
                        <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                        <span className="ml-3 text-sm">{item.label}</span>
                    </button>
                );
            })}
        </div>
        <div className="p-4 border-t border-gray-100">
             <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl p-4 text-white shadow-lg">
                <p className="text-xs font-bold mb-1">PesaWise Pro</p>
                <p className="text-[10px] opacity-80 mb-2">Unlock AI insights</p>
                <div className="h-1 w-full bg-white/30 rounded-full">
                    <div className="h-1 w-2/3 bg-white rounded-full"></div>
                </div>
             </div>
        </div>
      </div>
    </>
  );
};