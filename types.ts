export interface Transaction {
  id: string;
  rawMessage: string;
  amount: number;
  currency: string;
  recipient: string; // or sender if income
  date: string;
  type: 'EXPENSE' | 'INCOME';
  category: string;
  balance: number;
}

export interface SpendingCategory {
  name: string;
  amount: number;
  color: string;
}

export interface AIReport {
  weeklySpend: number;
  savingsSuggestion: number;
  insight: string;
  mood: 'happy' | 'concerned' | 'neutral';
  topCategory: string;
}

export enum Screen {
  HOME = 'HOME',
  TRANSACTIONS = 'TRANSACTIONS',
  COACH = 'COACH',
  GOALS = 'GOALS',
  BLUEPRINT = 'BLUEPRINT',
  PREMIUM = 'PREMIUM',
  PROFILE = 'PROFILE'
}

export interface UserProfile {
  name: string;
  savingsGoal: number;
  currentSavings: number;
  streakDays: number;
  pin?: string; // Encrypted in real app, plain string for demo
  subscriptionStatus: 'FREE' | 'PREMIUM';
  referralCode: string;
  aiCredits: number; // New field for freemium limits
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'TRANSACTION' | 'ALERT' | 'GOAL';
}