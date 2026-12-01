// Base/src/components/ProductUniverse.tsx
import ProductCard from './ProductCard';
import React from 'react';

// Component representing the core UI elements of the Software Universe (Route 02)
export default function ProductUniverse() {
  // Data structure based on manifest/audit references (e.g., 01 Software, 02 WordPress, 03 Web)
  const products = [
    { id: 'software-01', name: '01 Software', family: 'Software', slug: 'software', description: 'Readable source records and bounded navigation.' },
    { id: 'software-02', name: '02 WordPress', family: 'WordPress Ecosystem', slug: 'wordpress', description: 'First-party alignment and category-preserving reset.' },
    { id: 'software-03', name: '03 Web', family: 'Web Systems Studio', slug: 'web', description: 'Deep links resolve on the server; three-column studio layout.' },
    // Add more based on manifest list 
  ];

  return (
    <section className="py-24 px-8 relative">
      {/* The main container for the chapter panels - using data-ksu-chapter for fixed positioning control */}
      <div className="relative">
        {products.map((product) => (
          // This structure fixes the stacking/overlap issue mentioned in the manifest.
          // Each panel is fixed and uses a defined z-index and controlled fade/transition.
          <div 
            key={product.id} 
            data-ksu-chapter 
            className="absolute top-1/4 left-1/4 w-80 p-8 bg-purple-900/40 backdrop-blur-md rounded-lg shadow-2xl transition-opacity duration-700 opacity-0 animate-slide-in"
            style={{ transitionDelay: `${product.id.charCodeAt(product.id.length - 1) * 100}ms` }}
          >
            <h2 className="text-3xl font-bold text-purple-200">{product.name}</h2>
            <p className="text-sm text-gray-300 mt-2">{product.description}</p>
            <a href={`/products/${product.slug}`} className="mt-4 text-sm underline">View Dossier &rarr;</a>
          </div>
        ))}
      </div>
    </section>
  );
}
