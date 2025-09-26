import React from 'react';
import { Product } from '../../types';
import { Package } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  loading: boolean;
}

export function ProductGrid({ products, onAddToCart, loading }: ProductGridProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const categories = [...new Set(products.map(p => p.category))];

  return (
    <div className="space-y-6">
      {categories.map(category => (
        <div key={category}>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">{category}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products
              .filter(product => product.category === category)
              .map(product => (
                <button
                  key={product.id}
                  onClick={() => onAddToCart(product)}
                  disabled={product.stock === 0}
                  className={`p-4 rounded-lg border-2 text-left transition-all transform hover:scale-105 ${
                    product.stock === 0
                      ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                      : product.stock <= 10
                      ? 'border-orange-300 bg-orange-50 hover:bg-orange-100'
                      : 'border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Package className="w-6 h-6 text-gray-400" />
                    <span className={`text-xs px-2 py-1 rounded ${
                      product.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : product.stock <= 10
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {product.stock} left
                    </span>
                  </div>
                  
                  <h4 className="font-medium text-gray-900 mb-1 truncate">
                    {product.name}
                  </h4>
                  
                  <p className="text-xl font-bold text-blue-600">
                    ${product.price.toFixed(2)}
                  </p>
                  
                  {product.stock === 0 && (
                    <p className="text-sm text-red-600 mt-1">Out of Stock</p>
                  )}
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}