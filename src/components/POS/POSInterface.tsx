import React, { useState } from 'react';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';
import { CheckoutModal } from './CheckoutModal';
import { Receipt } from './Receipt';
import { BarcodeScanner } from '../Barcode/BarcodeScanner';
import { PhoneScannerBridge } from '../Barcode/PhoneScannerBridge';
import { useProducts, useTransactions } from '../../hooks/useDatabase';
import { Product, CartItem } from '../../types';
import { AlertCircle, Scan, Smartphone } from 'lucide-react';

export function POSInterface() {
  const { products, loading } = useProducts();
  const { processTransaction } = useTransactions();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showPhoneScanner, setShowPhoneScanner] = useState(false);

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;

    const existingItem = cart.find(item => item.product.id === product.id);
    
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(cart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      }
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, quantity }
        : item
    ));
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const handleCheckout = async (paymentMethod: 'cash' | 'card' | 'digital') => {
    const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    
    const transaction = {
      items: cart.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        total: item.product.price * item.quantity
      })),
      total,
      payment_method: paymentMethod,
      cashier: 'Cashier'
    };

    const transactionId = await processTransaction(transaction);
    
    if (transactionId) {
      // Create a mock transaction object for the receipt
      const receiptTransaction = {
        id: transactionId,
        items: transaction.items,
        total: transaction.total,
        payment_method: transaction.payment_method,
        created_at: new Date().toISOString(),
        cashier: transaction.cashier
      };
      
      setLastTransaction(receiptTransaction);
      setCart([]);
      setShowReceipt(true);
      setNotification('Transaction completed successfully!');
      setTimeout(() => setNotification(null), 3000);
    } else {
      setNotification('Transaction failed. Please try again.');
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleBarcodeScanned = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode);
    if (product) {
      addToCart(product);
      setNotification(`Added ${product.name} to cart`);
      setTimeout(() => setNotification(null), 3000);
    } else {
      setNotification(`Product with barcode ${barcode} not found`);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto p-6">
      {notification && (
        <div className="mb-4 p-4 bg-green-100 border border-green-200 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 text-green-600 mr-2" />
          <span className="text-green-700">{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowScanner(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Scan className="w-4 h-4 mr-2" />
                PC Scanner
              </button>
              <button
                onClick={() => setShowPhoneScanner(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Phone Scanner
              </button>
            </div>
          </div>
          <ProductGrid 
            products={products}
            onAddToCart={addToCart}
            loading={loading}
          />
        </div>
        
        <div className="lg:col-span-1">
          <Cart
            items={cart}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onCheckout={() => setShowCheckout(true)}
          />
        </div>
      </div>

      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        items={cart}
        total={total}
        onConfirm={handleCheckout}
      />

      <Receipt
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        transaction={lastTransaction}
        onPrint={() => {
          setShowReceipt(false);
          setNotification('Receipt printed successfully!');
          setTimeout(() => setNotification(null), 3000);
        }}
      />

      <BarcodeScanner
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScan={handleBarcodeScanned}
      />

      <PhoneScannerBridge
        isOpen={showPhoneScanner}
        onClose={() => setShowPhoneScanner(false)}
        onScan={handleBarcodeScanned}
      />
    </div>
  );
}