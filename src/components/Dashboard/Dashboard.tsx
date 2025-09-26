import React, { useState } from 'react';
import { StatsCard } from './StatsCard';
import { SalesChart } from './SalesChart';
import { RecentTransactions } from './RecentTransactions';
import { useSalesReport, useTransactions, useLowStock } from '../../hooks/useDatabase';
import { DollarSign, ShoppingBag, TrendingUp, AlertTriangle } from 'lucide-react';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export function Dashboard() {
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('today');
  const { transactions } = useTransactions();
  const { lowStockProducts } = useLowStock(10);
  
  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case 'today':
        return {
          start: format(startOfDay(now), 'yyyy-MM-dd HH:mm:ss'),
          end: format(endOfDay(now), 'yyyy-MM-dd HH:mm:ss')
        };
      case 'week':
        return {
          start: format(startOfWeek(now), 'yyyy-MM-dd HH:mm:ss'),
          end: format(endOfWeek(now), 'yyyy-MM-dd HH:mm:ss')
        };
      case 'month':
        return {
          start: format(startOfMonth(now), 'yyyy-MM-dd HH:mm:ss'),
          end: format(endOfMonth(now), 'yyyy-MM-dd HH:mm:ss')
        };
      default:
        return { start: undefined, end: undefined };
    }
  };

  const { start, end } = getDateRange();
  const { report, loading } = useSalesReport(start, end);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        
        <div className="flex space-x-2">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                dateRange === range
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />
            <h3 className="text-sm font-medium text-orange-800">
              Low Stock Alert: {lowStockProducts.length} product(s) running low
            </h3>
          </div>
          <div className="mt-2 text-sm text-orange-700">
            {lowStockProducts.map(product => product.name).join(', ')}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Sales"
          value={`$${report?.total_sales?.toFixed(2) || '0.00'}`}
          icon={DollarSign}
        />
        <StatsCard
          title="Transactions"
          value={report?.total_transactions || 0}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Average Sale"
          value={`$${report?.avg_transaction?.toFixed(2) || '0.00'}`}
          icon={TrendingUp}
        />
        <StatsCard
          title="Low Stock Items"
          value={lowStockProducts.length}
          icon={AlertTriangle}
          changeType={lowStockProducts.length > 0 ? 'negative' : 'positive'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <SalesChart data={report?.sales_by_category || []} />
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
          <div className="space-y-3">
            {report?.top_products?.slice(0, 5).map((product: any, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{product.product_name}</p>
                  <p className="text-sm text-gray-500">{product.quantity_sold} sold</p>
                </div>
                <p className="font-semibold text-green-600">
                  ${product.revenue.toFixed(2)}
                </p>
              </div>
            )) || (
              <p className="text-gray-500 text-center py-4">No sales data available</p>
            )}
          </div>
        </div>
      </div>

      <RecentTransactions transactions={transactions} />
    </div>
  );
}