// Base/src/components/ProductCard.tsx
import React from 'react';

export default function ProductCard({ product }) {
  // Simple card representation for the universe view
  return (
    <div className="p-4 border border-purple-700/50 rounded-lg hover:shadow-lg transition-all duration-300">
      <h3 className="text-xl font-semibold text-purple-300">{product.name}</h3>
      <p className="text-sm text-gray-400 mt-1">{product.description}</p>
    </div>
  );
}
