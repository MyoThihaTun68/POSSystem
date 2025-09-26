import React from 'react';
import { Transaction } from '../../types';
import { format } from 'date-fns';
import { CreditCard, Banknote, Smartphone } from 'lucide-react';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return <Banknote className="w-4 h-4" />;
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'digital':
        return <Smartphone className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
      </div>
      
      <div className="divide-y divide-gray-200">
        {transactions.slice(0, 10).map((transaction) => (
          <div key={transaction.id} className="p-6 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full">
                  {getPaymentIcon(transaction.payment_method)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Transaction #{transaction.id}
                  </p>
                  <p className="text-sm text-gray-500">
                    {transaction.items.length} item(s) • {transaction.cashier}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  ${transaction.total.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">
                  {format(new Date(transaction.created_at), 'MMM dd, HH:mm')}
                </p>
              </div>
            </div>
            
            <div className="mt-2 text-sm text-gray-600">
              {transaction.items.map((item, index) => (
                <span key={index}>
                  {item.quantity}x {item.product_name}
                  {index < transaction.items.length - 1 && ', '}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}