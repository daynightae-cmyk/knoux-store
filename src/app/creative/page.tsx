// Base/src/app/creative/page.tsx
import React from 'react';
// Import styles and components here (e.g., VantaCanvas)

export default function CreativePage() {
  // Route 07: Creative. Implements Vanta Digital Atelier reference (01-vanta-digital-atelier).
  return (
    <div className="min-h-screen bg-black text-white">
      {/* VantaCanvas component renders the Three.js scene */}
      <VantaCanvas /> 
      {/* UI Overlay layers */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-white">
        <h1 className="text-7xl font-serif tracking-tighter">KNOUX STORE</h1>
        <p className="text-xl text-purple-300/80">Digital Headquarters</p>
        <p className="mt-20 text-sm text-gray-500">Live Responsive Canvas</p>
      </div>
    </div>
  );
}
