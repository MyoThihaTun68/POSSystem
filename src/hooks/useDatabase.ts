import { useState, useEffect } from 'react';
import { db } from '../database/db';
import { Product, Transaction } from '../types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    await db.init();
    const productList = db.getProducts();
    setProducts(productList);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addProduct = async (product: Omit<Product, 'id'>) => {
    const success = db.addProduct(product);
    if (success) {
      await fetchProducts();
    }
    return success;
  };

  const updateProduct = async (id: number, product: Partial<Product>) => {
    const success = db.updateProduct(id, product);
    if (success) {
      await fetchProducts();
    }
    return success;
  };

  return {
    products,
    loading,
    fetchProducts,
    addProduct,
    updateProduct
  };
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    setLoading(true);
    await db.init();
    const transactionList = db.getTransactions();
    setTransactions(transactionList);
    setLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const processTransaction = async (transaction: Omit<Transaction, 'id' | 'created_at'>) => {
    const result = db.processTransaction(transaction);
    if (result) {
      await fetchTransactions();
    }
    return result;
  };

  return {
    transactions,
    loading,
    fetchTransactions,
    processTransaction
  };
}

export function useSalesReport(startDate?: string, endDate?: string) {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    await db.init();
    const salesReport = db.getSalesReport(startDate, endDate);
    setReport(salesReport);
    setLoading(false);
  };

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate]);

  return {
    report,
    loading,
    fetchReport
  };
}

export function useLowStock(threshold: number = 10) {
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);

  const fetchLowStock = async () => {
    await db.init();
    const products = db.getLowStockProducts(threshold);
    setLowStockProducts(products);
  };

  useEffect(() => {
    fetchLowStock();
  }, [threshold]);

  return {
    lowStockProducts,
    fetchLowStock
  };
}