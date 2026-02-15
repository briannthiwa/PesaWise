import React, { useState, useEffect } from 'react';
import { Screen, Transaction, UserProfile, AppNotification } from './types';
import { INITIAL_TRANSACTIONS, generateRandomTransaction } from './services/mockData';
import { BottomNav } from './components/BottomNav';
import { PermissionOverlay } from './components/PermissionOverlay';
import { Toast } from './components/Toast';
import { PinLock } from './components/PinLock';
import { NotificationDrawer } from './components/NotificationDrawer';
import { HomeScreen } from './screens/HomeScreen';
import { TransactionsScreen } from './screens/TransactionsScreen';
import { CoachScreen } from './screens/CoachScreen';
import { GoalsScreen } from './screens/GoalsScreen';
import { BlueprintScreen } from './screens/BlueprintScreen';
import { PremiumScreen } from './screens/PremiumScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.HOME);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Kevin',
    savingsGoal: 500,
    currentSavings: 150,
    streakDays: 4,
    pin: undefined,
    subscriptionStatus: 'FREE',
    referralCode: 'KEV2024',
    aiCredits: 3 // Give 3 free credits initially
  });

  const [hasPermission, setHasPermission] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initial Load Check
  useEffect(() => {
    // In a real app, we check Android permissions here
  }, []);

  // Simulate Real-time SMS arrival
  useEffect(() => {
    if (!hasPermission || !isUnlocked) return;

    const timeout = setTimeout(() => {
       simulateIncomingSMS();
    }, 5000);

    const interval = setInterval(() => {
        if(Math.random() > 0.7) {
            simulateIncomingSMS();
        }
    }, 20000);

    return () => {
        clearTimeout(timeout);
        clearInterval(interval);
    };
  }, [hasPermission, isUnlocked]);

  const simulateIncomingSMS = () => {
    setTransactions(prev => {
        const lastBalance = prev.length > 0 ? prev[0].balance : 5000;
        const newTx = generateRandomTransaction(lastBalance);
        
        setToastMessage(`${newTx.currency}${newTx.amount} at ${newTx.recipient}`);

        const newNotif: AppNotification = {
            id: uuidv4(),
            title: `New Transaction: ${newTx.recipient}`,
            message: `Spent ${newTx.currency}${newTx.amount} on ${newTx.category}. Balance: ${newTx.currency}${newTx.balance}`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'TRANSACTION'
        };
        setNotifications(prevN => [newNotif, ...prevN]);
        
        if (newTx.category === 'Savings') {
            setUserProfile(curr => {
                const goalNotif: AppNotification = {
                    id: uuidv4(),
                    title: 'Savings Goal Progress!',
                    message: `Great job! You saved ${newTx.currency}${newTx.amount}. Streak +1!`,
                    timestamp: new Date().toISOString(),
                    read: false,
                    type: 'GOAL'
                };
                setNotifications(prevN => [goalNotif, ...prevN]);

                return {
                    ...curr,
                    currentSavings: curr.currentSavings + newTx.amount,
                    streakDays: curr.streakDays + 1
                };
            });
        }

        return [newTx, ...prev];
    });
  };

  const handleGrantPermission = () => {
      setHasPermission(true);
  };

  const handlePinSuccess = (pin: string) => {
      if (!userProfile.pin) {
          setUserProfile(prev => ({ ...prev, pin }));
      }
      setIsUnlocked(true);
      setToastMessage("Secure Access Granted");
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...updates }));
  };
  
  const handleUpgrade = () => {
    setUserProfile(prev => ({ ...prev, subscriptionStatus: 'PREMIUM' }));
    setTimeout(() => {
        setCurrentScreen(Screen.HOME);
    }, 3000);
  };

  const handleDeductCredit = () => {
    if (userProfile.subscriptionStatus === 'FREE') {
      setUserProfile(prev => ({
        ...prev,
        aiCredits: Math.max(0, prev.aiCredits - 1)
      }));
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.HOME:
        return <HomeScreen 
            transactions={transactions} 
            userProfile={userProfile} 
            onOpenNotifications={() => setShowNotifications(true)}
            notificationCount={notifications.filter(n => !n.read).length}
            onNavigateToPremium={() => setCurrentScreen(Screen.PREMIUM)}
            onNavigate={setCurrentScreen}
        />;
      case Screen.TRANSACTIONS:
        return <TransactionsScreen 
            transactions={transactions} 
            userProfile={userProfile}
            onAddTransaction={handleAddTransaction}
            onNavigateToPremium={() => setCurrentScreen(Screen.PREMIUM)}
        />;
      case Screen.COACH:
        return <CoachScreen 
            transactions={transactions} 
            userProfile={userProfile} 
            onNavigateToPremium={() => setCurrentScreen(Screen.PREMIUM)}
            onDeductCredit={handleDeductCredit}
        />;
      case Screen.GOALS:
        return <GoalsScreen 
            userProfile={userProfile} 
            transactions={transactions} 
            onUpdateProfile={updateUserProfile} 
            onAddTransaction={handleAddTransaction}
            onDeductCredit={handleDeductCredit}
        />;
      case Screen.PROFILE:
        return <ProfileScreen 
            userProfile={userProfile}
            onNavigateToPremium={() => setCurrentScreen(Screen.PREMIUM)}
            onNavigateToBlueprint={() => setCurrentScreen(Screen.BLUEPRINT)}
            onLogout={() => {
              setIsUnlocked(false);
              setToastMessage("Logged out");
            }}
        />;
      case Screen.BLUEPRINT:
        return <BlueprintScreen />;
      default:
        return <HomeScreen 
            transactions={transactions} 
            userProfile={userProfile}
            onOpenNotifications={() => setShowNotifications(true)}
            notificationCount={notifications.length}
            onNavigateToPremium={() => setCurrentScreen(Screen.PREMIUM)}
            onNavigate={setCurrentScreen}
        />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* 1. Permission Overlay (First Time) */}
      {!hasPermission && <PermissionOverlay onGrant={handleGrantPermission} />}

      {/* 2. PIN Lock */}
      {hasPermission && !isUnlocked && (
          <PinLock 
            mode={userProfile.pin ? 'UNLOCK' : 'SETUP'} 
            savedPin={userProfile.pin}
            onSuccess={handlePinSuccess}
          />
      )}
      
      {/* 3. Toast */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

      {/* 4. Notification Drawer */}
      <NotificationDrawer 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
        notifications={notifications}
        onClear={() => setNotifications([])}
      />

      {/* Premium Overlay Modal (Handles its own layout) */}
      {currentScreen === Screen.PREMIUM && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/80 backdrop-blur-sm">
             <div className="w-full max-w-md h-full md:h-auto md:max-h-[85vh] bg-white rounded-3xl overflow-hidden shadow-2xl">
                <PremiumScreen onUpgrade={handleUpgrade} onClose={() => setCurrentScreen(Screen.HOME)} />
             </div>
          </div>
      )}

      {/* Main App Container */}
      <div className={`min-h-screen relative ${!isUnlocked ? 'filter blur-sm pointer-events-none' : ''}`}>
        
        {/* Navigation - Sidebar on Desktop, Bottom on Mobile */}
        {currentScreen !== Screen.PREMIUM && (
            <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
        )}

        {/* Main Content Area */}
        <main className={`min-h-screen transition-all duration-300 ${currentScreen !== Screen.PREMIUM ? 'md:pl-64 pb-20 md:pb-0' : ''}`}>
            <div className="max-w-7xl mx-auto h-full min-h-screen">
                {renderScreen()}
            </div>
        </main>

      </div>
    </div>
  );
};

export default App;