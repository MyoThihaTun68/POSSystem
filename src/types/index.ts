export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
  barcode?: string;
  cost: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: number;
  items: Array<{
    product_id: number;
    product_name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  total: number;
  payment_method: 'cash' | 'card' | 'digital';
  created_at: string;
  cashier?: string;
}

export interface SalesReport {
  total_sales: number;
  total_transactions: number;
  avg_transaction: number;
  top_products: Array<{
    product_name: string;
    quantity_sold: number;
    revenue: number;
  }>;
  sales_by_category: Array<{
    category: string;
    total: number;
  }>;
}