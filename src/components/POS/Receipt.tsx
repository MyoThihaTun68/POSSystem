import React from 'react';
import { Transaction } from '../../types';
import { format } from 'date-fns';
import { Printer, X } from 'lucide-react';

interface ReceiptProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onPrint: () => void;
}

export function Receipt({ isOpen, onClose, transaction, onPrint }: ReceiptProps) {
  if (!isOpen || !transaction) return null;

  const handlePrint = () => {
    window.print();
    onPrint();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 no-print">
          <h2 className="text-xl font-semibold">Transaction Receipt</h2>
          <div className="flex space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div id="receipt-content" className="receipt-paper">
          {/* Store Header */}
          <div className="text-center mb-6 border-b-2 border-dashed border-gray-300 pb-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">POS Store</h1>
            <p className="text-sm text-gray-600">123 Business Street</p>
            <p className="text-sm text-gray-600">City, State 12345</p>
            <p className="text-sm text-gray-600">Phone: (555) 123-4567</p>
          </div>

          {/* Transaction Info */}
          <div className="mb-4 text-sm">
            <div className="flex justify-between mb-1">
              <span className="font-medium">Receipt #:</span>
              <span>{transaction.id.toString().padStart(6, '0')}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Date:</span>
              <span>{format(new Date(transaction.created_at), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Time:</span>
              <span>{format(new Date(transaction.created_at), 'HH:mm:ss')}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Cashier:</span>
              <span>{transaction.cashier || 'System'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Payment:</span>
              <span className="capitalize">{transaction.payment_method}</span>
            </div>
          </div>

          {/* Items */}
          <div className="border-t-2 border-dashed border-gray-300 pt-4 mb-4">
            <h3 className="font-semibold mb-3 text-center">ITEMS PURCHASED</h3>
            {transaction.items.map((item, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product_name}</p>
                    <p className="text-xs text-gray-600">
                      {item.quantity} × ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-semibold text-sm ml-2">
                    ${item.total.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t-2 border-dashed border-gray-300 pt-4 mb-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>${transaction.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax (0%):</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-2">
                <span>TOTAL:</span>
                <span>${transaction.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-gray-600 border-t-2 border-dashed border-gray-300 pt-4">
            <p className="mb-2">Thank you for your business!</p>
            <p className="mb-2">Return Policy: 30 days with receipt</p>
            <p className="mb-2">Customer Service: (555) 123-4567</p>
            <p>Visit us online: www.posstore.com</p>
          </div>

          {/* Barcode placeholder */}
          <div className="text-center mt-4">
            <div className="inline-block">
              <div className="bg-black text-white px-4 py-1 font-mono text-xs mb-1">
                |||| ||| |||| ||| ||||
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {transaction.id.toString().padStart(12, '0')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}