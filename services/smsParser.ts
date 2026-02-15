import { Transaction } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Simple regex to simulate parsing.
// Real-world would need more robust regex for variations.
// Example: "Confirmed. Ksh500.00 sent to MOMO PAY..."
const EXPENSE_REGEX = /Confirmed\.\s+([A-Za-z]+)([\d,]+(?:\.\d{2})?)\s+(?:sent to|paid to)\s+(.+?)(?:\s+for.+?)?\s+on\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s+at\s+(\d{1,2}:\d{2}\s+(?:AM|PM)).+balance is\s+([A-Za-z]+)([\d,]+(?:\.\d{2})?)/i;
const INCOME_REGEX = /Confirmed\.\s+([A-Za-z]+)([\d,]+(?:\.\d{2})?)\s+received from\s+(.+?)\s+on\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s+at\s+(\d{1,2}:\d{2}\s+(?:AM|PM)).+balance is\s+([A-Za-z]+)([\d,]+(?:\.\d{2})?)/i;

export const parseSMS = (message: string): Transaction | null => {
  // Try Expense
  const expenseMatch = message.match(EXPENSE_REGEX);
  if (expenseMatch) {
    const currency = expenseMatch[1];
    const amountStr = expenseMatch[2].replace(/,/g, '');
    const recipient = expenseMatch[3];
    // Date parsing simplified for demo
    const balanceStr = expenseMatch[7].replace(/,/g, '');

    return {
      id: uuidv4(),
      rawMessage: message,
      amount: parseFloat(amountStr),
      currency: currency,
      recipient: recipient.trim(),
      date: new Date().toISOString(), // Use current time for demo simplicity
      type: 'EXPENSE',
      category: categorize(recipient),
      balance: parseFloat(balanceStr)
    };
  }

  // Try Income
  const incomeMatch = message.match(INCOME_REGEX);
  if (incomeMatch) {
    const currency = incomeMatch[1];
    const amountStr = incomeMatch[2].replace(/,/g, '');
    const sender = incomeMatch[3];
    const balanceStr = incomeMatch[7].replace(/,/g, '');

    return {
      id: uuidv4(),
      rawMessage: message,
      amount: parseFloat(amountStr),
      currency: currency,
      recipient: sender.trim(),
      date: new Date().toISOString(),
      type: 'INCOME',
      category: 'Income',
      balance: parseFloat(balanceStr)
    };
  }

  return null;
};

// Basic Rule-based categorization
const categorize = (recipient: string): string => {
  const r = recipient.toUpperCase();
  if (r.includes('MOMO') || r.includes('CAFE') || r.includes('FOOD') || r.includes('SUPERMARKET')) return 'Food';
  if (r.includes('AIRTEL') || r.includes('SAFARICOM') || r.includes('DATA')) return 'Data/Airtime';
  if (r.includes('MATATU') || r.includes('UBER') || r.includes('BOLT') || r.includes('FUEL')) return 'Transport';
  if (r.includes('KPLC') || r.includes('RENT')) return 'Bills';
  return 'General';
};