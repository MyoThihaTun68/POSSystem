import initSqlJs, { Database } from 'sql.js';
import { Product, Transaction } from '../types';

class POSDatabase {
  private db: Database | null = null;
  private initialized = false;

  async init() {
    if (this.initialized) return;

    const SQL = await initSqlJs({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`
    });

    // Try to load existing database from localStorage
    const savedDb = localStorage.getItem('pos_database');
    if (savedDb) {
      const uint8Array = new Uint8Array(
        atob(savedDb).split('').map(char => char.charCodeAt(0))
      );
      this.db = new SQL.Database(uint8Array);
    } else {
      this.db = new SQL.Database();
      this.createTables();
      this.seedData();
    }

    this.initialized = true;
  }

  private createTables() {
    if (!this.db) return;

    // Products table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        barcode TEXT,
        cost REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Transactions table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total REAL NOT NULL,
        payment_method TEXT NOT NULL,
        cashier TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Transaction items table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS transaction_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        total REAL NOT NULL,
        FOREIGN KEY (transaction_id) REFERENCES transactions (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
      )
    `);
  }

  private seedData() {
    if (!this.db) return;

    const sampleProducts = [
      { name: 'Espresso', price: 2.50, stock: 100, category: 'Beverages', cost: 0.80, barcode: '1234567890123' },
      { name: 'Cappuccino', price: 3.75, stock: 80, category: 'Beverages', cost: 1.20, barcode: '1234567890124' },
      { name: 'Croissant', price: 2.25, stock: 45, category: 'Pastries', cost: 0.90, barcode: '1234567890125' },
      { name: 'Blueberry Muffin', price: 2.95, stock: 30, category: 'Pastries', cost: 1.10, barcode: '1234567890126' },
      { name: 'Caesar Salad', price: 8.50, stock: 25, category: 'Food', cost: 3.20, barcode: '1234567890127' },
      { name: 'Grilled Sandwich', price: 6.75, stock: 35, category: 'Food', cost: 2.80, barcode: '1234567890128' },
      { name: 'Green Tea', price: 2.00, stock: 60, category: 'Beverages', cost: 0.60, barcode: '1234567890129' },
      { name: 'Chocolate Cake', price: 4.50, stock: 20, category: 'Desserts', cost: 1.80, barcode: '1234567890130' },
    ];

    const stmt = this.db.prepare(`
      INSERT INTO products (name, price, stock, category, cost, barcode) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    sampleProducts.forEach(product => {
      stmt.run([product.name, product.price, product.stock, product.category, product.cost, product.barcode]);
    });

    stmt.free();
  }

  saveToStorage() {
    if (!this.db) return;
    const data = this.db.export();
    const base64 = btoa(String.fromCharCode(...data));
    localStorage.setItem('pos_database', base64);
  }

  getProducts(): Product[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare('SELECT * FROM products ORDER BY category, name');
    const products: Product[] = [];
    
    while (stmt.step()) {
      products.push(stmt.getAsObject() as Product);
    }
    
    stmt.free();
    return products;
  }

  getProduct(id: number): Product | null {
    if (!this.db) return null;
    
    const stmt = this.db.prepare('SELECT * FROM products WHERE id = ?');
    stmt.bind([id]);
    
    if (stmt.step()) {
      const product = stmt.getAsObject() as Product;
      stmt.free();
      return product;
    }
    
    stmt.free();
    return null;
  }

  addProduct(product: Omit<Product, 'id'>): boolean {
    if (!this.db) return false;
    
    try {
      const stmt = this.db.prepare(`
        INSERT INTO products (name, price, stock, category, image, barcode, cost) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      
      stmt.run([
        product.name,
        product.price,
        product.stock,
        product.category,
        product.image || null,
        product.barcode || null,
        product.cost
      ]);
      
      stmt.free();
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Error adding product:', error);
      return false;
    }
  }

  updateProduct(id: number, product: Partial<Product>): boolean {
    if (!this.db) return false;
    
    try {
      const fields = Object.keys(product).filter(key => key !== 'id');
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      const values = fields.map(field => product[field as keyof Product]);
      
      const stmt = this.db.prepare(`UPDATE products SET ${setClause} WHERE id = ?`);
      stmt.run([...values, id]);
      stmt.free();
      
      this.saveToStorage();
      return true;
    } catch (error) {
      console.error('Error updating product:', error);
      return false;
    }
  }

  processTransaction(transaction: Omit<Transaction, 'id' | 'created_at'>): boolean {
    if (!this.db) return false;
    
    try {
      // Start transaction
      this.db.exec('BEGIN TRANSACTION');
      
      // Insert transaction
      const transactionStmt = this.db.prepare(`
        INSERT INTO transactions (total, payment_method, cashier) 
        VALUES (?, ?, ?)
      `);
      
      transactionStmt.run([
        transaction.total,
        transaction.payment_method,
        transaction.cashier || 'System'
      ]);
      
      const result = this.db.exec('SELECT last_insert_rowid()');
      const transactionId = result[0].values[0][0] as number;
      
      // Insert transaction items and update stock
      const itemStmt = this.db.prepare(`
        INSERT INTO transaction_items (transaction_id, product_id, product_name, quantity, price, total) 
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      
      const stockStmt = this.db.prepare(`
        UPDATE products SET stock = stock - ? WHERE id = ?
      `);
      
      transaction.items.forEach(item => {
        itemStmt.run([
          transactionId,
          item.product_id,
          item.product_name,
          item.quantity,
          item.price,
          item.total
        ]);
        
        stockStmt.run([item.quantity, item.product_id]);
      });
      
      itemStmt.free();
      stockStmt.free();
      transactionStmt.free();
      
      // Commit transaction
      this.db.exec('COMMIT');
      this.saveToStorage();
      return transactionId;
    } catch (error) {
      console.error('Error processing transaction:', error);
      this.db?.exec('ROLLBACK');
      return false;
    }
  }

  getTransactions(limit: number = 50): Transaction[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare(`
      SELECT t.*, 
             ti.product_id, ti.product_name, ti.quantity, ti.price, ti.total as item_total
      FROM transactions t
      LEFT JOIN transaction_items ti ON t.id = ti.transaction_id
      ORDER BY t.created_at DESC
      LIMIT ?
    `);
    
    stmt.bind([limit]);
    
    const transactionMap = new Map<number, Transaction>();
    
    while (stmt.step()) {
      const row = stmt.getAsObject();
      const transactionId = row.id as number;
      
      if (!transactionMap.has(transactionId)) {
        transactionMap.set(transactionId, {
          id: transactionId,
          total: row.total as number,
          payment_method: row.payment_method as 'cash' | 'card' | 'digital',
          created_at: row.created_at as string,
          cashier: row.cashier as string,
          items: []
        });
      }
      
      const transaction = transactionMap.get(transactionId)!;
      if (row.product_id) {
        transaction.items.push({
          product_id: row.product_id as number,
          product_name: row.product_name as string,
          quantity: row.quantity as number,
          price: row.price as number,
          total: row.item_total as number
        });
      }
    }
    
    stmt.free();
    return Array.from(transactionMap.values());
  }

  getSalesReport(startDate?: string, endDate?: string) {
    if (!this.db) return null;
    
    let dateFilter = '';
    const params: any[] = [];
    
    if (startDate && endDate) {
      dateFilter = 'WHERE t.created_at BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    
    // Get total sales and transactions
    const totalStmt = this.db.prepare(`
      SELECT 
        COUNT(*) as total_transactions,
        COALESCE(SUM(total), 0) as total_sales,
        COALESCE(AVG(total), 0) as avg_transaction
      FROM transactions t
      ${dateFilter}
    `);
    
    if (params.length > 0) {
      totalStmt.bind(params);
    }
    
    const totals = totalStmt.step() ? totalStmt.getAsObject() : {};
    totalStmt.free();
    
    // Get top products
    const topProductsStmt = this.db.prepare(`
      SELECT 
        ti.product_name,
        SUM(ti.quantity) as quantity_sold,
        SUM(ti.total) as revenue
      FROM transaction_items ti
      JOIN transactions t ON ti.transaction_id = t.id
      ${dateFilter}
      GROUP BY ti.product_id, ti.product_name
      ORDER BY revenue DESC
      LIMIT 10
    `);
    
    if (params.length > 0) {
      topProductsStmt.bind(params);
    }
    
    const topProducts = [];
    while (topProductsStmt.step()) {
      topProducts.push(topProductsStmt.getAsObject());
    }
    topProductsStmt.free();
    
    // Get sales by category
    const categoryStmt = this.db.prepare(`
      SELECT 
        p.category,
        SUM(ti.total) as total
      FROM transaction_items ti
      JOIN transactions t ON ti.transaction_id = t.id
      JOIN products p ON ti.product_id = p.id
      ${dateFilter}
      GROUP BY p.category
      ORDER BY total DESC
    `);
    
    if (params.length > 0) {
      categoryStmt.bind(params);
    }
    
    const salesByCategory = [];
    while (categoryStmt.step()) {
      salesByCategory.push(categoryStmt.getAsObject());
    }
    categoryStmt.free();
    
    return {
      total_sales: totals.total_sales || 0,
      total_transactions: totals.total_transactions || 0,
      avg_transaction: totals.avg_transaction || 0,
      top_products: topProducts,
      sales_by_category: salesByCategory
    };
  }

  getLowStockProducts(threshold: number = 10): Product[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare('SELECT * FROM products WHERE stock <= ? ORDER BY stock ASC');
    stmt.bind([threshold]);
    
    const products: Product[] = [];
    while (stmt.step()) {
      products.push(stmt.getAsObject() as Product);
    }
    
    stmt.free();
    return products;
  }
}

export const db = new POSDatabase();