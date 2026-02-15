import React from 'react';
import { Transaction } from '../types';
import { ArrowDownLeft, ArrowUpRight, Coffee, Wifi, Truck, Zap, ShoppingBag } from 'lucide-react';

interface Props {
  transaction: Transaction;
}

const getCategoryIcon = (cat: string) => {
  switch (cat) {
    case 'Food': return <Coffee size={16} />;
    case 'Data/Airtime': return <Wifi size={16} />;
    case 'Transport': return <Truck size={16} />;
    case 'Bills': return <Zap size={16} />;
    default: return <ShoppingBag size={16} />;
  }
};

export const TransactionCard: React.FC<Props> = ({ transaction }) => {
  const isExpense = transaction.type === 'EXPENSE';

  return (
    <div className="flex items-center p-3 bg-white rounded-xl shadow-sm border border-gray-100 mb-2">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
        isExpense ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
      }`}>
        {isExpense ? getCategoryIcon(transaction.category) : <ArrowDownLeft size={18} />}
      </div>
      <div className="flex-1">
        <h3 className="text-sm font-bold text-gray-800 truncate">{transaction.recipient}</h3>
        <p className="text-xs text-gray-500">{new Date(transaction.date).toLocaleDateString()} • {transaction.category}</p>
      </div>
      <div className="text-right">
        <span className={`block font-bold text-sm ${isExpense ? 'text-gray-900' : 'text-green-600'}`}>
          {isExpense ? '-' : '+'}{transaction.currency}{transaction.amount.toLocaleString()}
        </span>
        <span className="text-[10px] text-gray-400">Bal: {transaction.currency}{transaction.balance.toLocaleString()}</span>
      </div>
    </div>
  );
};