import { Transaction } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    rawMessage: 'QB345TGH Confirmed. Ksh500.00 sent to MOMO CAFE for account LUNCH on 23/10/24 at 12:30 PM. New M-PESA balance is Ksh1,200.00.',
    amount: 500,
    currency: 'Ksh',
    recipient: 'MOMO CAFE',
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    type: 'EXPENSE',
    category: 'Food',
    balance: 1200
  },
  {
    id: 't2',
    rawMessage: 'QB346U78 Confirmed. Ksh50.00 paid to AIRTEL AIRTIME on 23/10/24 at 9:00 AM. New M-PESA balance is Ksh1,700.00.',
    amount: 50,
    currency: 'Ksh',
    recipient: 'AIRTEL AIRTIME',
    date: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    type: 'EXPENSE',
    category: 'Data/Airtime',
    balance: 1700
  },
  {
    id: 't3',
    rawMessage: 'QB341X99 Confirmed. Ksh2,000.00 received from JOHN DOE on 22/10/24 at 4:00 PM. New M-PESA balance is Ksh3,750.00.',
    amount: 2000,
    currency: 'Ksh',
    recipient: 'JOHN DOE',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    type: 'INCOME',
    category: 'Income',
    balance: 3750
  },
  {
    id: 't4',
    rawMessage: 'QB348Y22 Confirmed. Ksh1,500.00 sent to MATATU SACCO on 21/10/24 at 7:00 AM. New M-PESA balance is Ksh1,750.00.',
    amount: 1500,
    currency: 'Ksh',
    recipient: 'MATATU SACCO',
    date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    type: 'EXPENSE',
    category: 'Transport',
    balance: 1750
  }
];

const MERCHANTS = ['JAVA HOUSE', 'NAIVAS', 'QUICKMART', 'UBER', 'BOLT', 'KPLC PREPAID', 'ZUKU FIBER', 'TOTAL STATION', 'M-SHWARI'];
const CATEGORIES: Record<string, string> = {
    'JAVA HOUSE': 'Food',
    'NAIVAS': 'Food',
    'QUICKMART': 'Food',
    'UBER': 'Transport',
    'BOLT': 'Transport',
    'KPLC PREPAID': 'Bills',
    'ZUKU FIBER': 'Bills',
    'TOTAL STATION': 'Transport',
    'M-SHWARI': 'Savings'
};

export const generateRandomTransaction = (currentBalance: number): Transaction => {
    const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)];
    const amount = Math.floor(Math.random() * 9 + 1) * 50; // 50, 100... 500
    const newBalance = currentBalance - amount;
    const date = new Date();
    
    // Simulate M-Pesa Code
    const code = 'QC' + Math.floor(Math.random() * 100000) + 'X';

    const rawMsg = `${code} Confirmed. Ksh${amount}.00 sent to ${merchant} on ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}. New M-PESA balance is Ksh${newBalance}.00.`;

    return {
        id: uuidv4(),
        rawMessage: rawMsg,
        amount: amount,
        currency: 'Ksh',
        recipient: merchant,
        date: date.toISOString(),
        type: 'EXPENSE',
        category: CATEGORIES[merchant] || 'General',
        balance: newBalance
    };
}