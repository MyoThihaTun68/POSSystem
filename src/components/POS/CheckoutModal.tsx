import React, { useState } from 'react';
import { CartItem } from '../../types';
import { X, CreditCard, Banknote, Smartphone } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  total: number;
  onConfirm: (paymentMethod: 'cash' | 'card' | 'digital') => void;
}

export function CheckoutModal({ isOpen, onClose, items, total, onConfirm }: CheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'digital'>('cash');
  const [cashReceived, setCashReceived] = useState('');
  
  if (!isOpen) return null;

  const change = paymentMethod === 'cash' ? Math.max(0, parseFloat(cashReceived) - total) : 0;
  const canProceed = paymentMethod !== 'cash' || parseFloat(cashReceived) >= total;

  const handleConfirm = () => {
    if (canProceed) {
      onConfirm(paymentMethod);
      onClose();
      setCashReceived('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Checkout</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium mb-2">Order Summary</h3>
            {items.map(item => (
              <div key={item.product.id} className="flex justify-between text-sm mb-1">
                <span>{item.quantity}x {item.product.name}</span>
                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t mt-2 pt-2 flex justify-between font-semibold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-3">Payment Method</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`p-3 rounded-lg border-2 text-center transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Banknote className="w-6 h-6 mx-auto mb-1" />
                <span className="text-sm">Cash</span>
              </button>
              
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-lg border-2 text-center transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <CreditCard className="w-6 h-6 mx-auto mb-1" />
                <span className="text-sm">Card</span>
              </button>
              
              <button
                onClick={() => setPaymentMethod('digital')}
                className={`p-3 rounded-lg border-2 text-center transition-colors ${
                  paymentMethod === 'digital'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Smartphone className="w-6 h-6 mx-auto mb-1" />
                <span className="text-sm">Digital</span>
              </button>
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Cash Received
              </label>
              <input
                type="number"
                step="0.01"
                value={cashReceived}
                onChange={(e) => setCashReceived(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
              {change > 0 && (
                <p className="text-sm text-green-600 mt-1">
                  Change: ${change.toFixed(2)}
                </p>
              )}
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!canProceed}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}