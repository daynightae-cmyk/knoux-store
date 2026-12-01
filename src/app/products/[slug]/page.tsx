// Base/src/app/products/[slug]/page.tsx
import React from 'react';

// Dummy data function simulating API/DB lookup based on slug
const getProductDossier = (slug: string) => {
  return {
    name: slug.toUpperCase().replace('-', ' '),
    description: `Detailed dossier for the ${slug}. Includes OS, repo, and release evidence matching the ${slug} reference.`,
    // Mocking the required selector component
    dossierSelector: ['Desktop', 'Tablet', 'Mobile'],
    // Mocking the chapter-panel fix implementation
    chapters: ['One Core', 'Capture Build', 'Navigate by Intent']
  };
};

export default function ProductDossierPage({ params }: { params: { slug: string } }) {
  const dossier = getProductDossier(params.slug);

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-5xl font-extrabold text-purple-300 mb-8">{dossier.name}</h1>
      
      {/* Dossier Detail & Selector (Desktop/Mobile/Arrival/Anatomy Selector) */}
      <div className="flex justify-between items-start mb-12">
        {dossier.dossierSelector.map(device => (
          <div key={device} className="text-center">
            <div className="w-16 h-16 border border-purple-700/50 rounded-md mx-auto flex items-center justify-center">{device}</div>
            <span className="text-xs mt-1">{device} View</span>
          </div>
        ))}
      </div>

      {/* Chapter Panels (Fixed positioning implemented to fix stacking/overlap) */}
      <div className="relative h-[80vh]">
        {dossier.chapters.map((chapter, index) => (
          <div 
            key={index} 
            className="absolute top-[20%] left-[10%] w-96 p-6 bg-purple-900/40 backdrop-blur-md rounded-lg shadow-2xl transition-opacity duration-700"
            style={{ top: `${20 + (index * 25)}%`, left: `${10 + (index * 15)}%` }}
          >
            <h3 className="text-xl font-semibold text-purple-200">{chapter}</h3>
            <p className="text-sm text-gray-300 mt-2">{dossier.description}</p>
          </div>
        ))}
      </div>
      
      {/* Detailed content area */}
      <div className="mt-20 text-lg text-gray-200">
        {dossier.description}
      </div>
    </div>
  );
}
