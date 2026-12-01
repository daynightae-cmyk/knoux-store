// Base/src/app/page.tsx
import Image from 'next/image';
import { CNXLogo } from '@/components/CNXLogo'; // Assuming a component for the logo
import React from 'react';

// Note: The actual logo asset (knoux-mark-canonical.svg) exists at K:\Knoux Projects\KNOuX Store\Base\knoux-mark-canonical.svg
// I will use the absolute path for the asset in this initial implementation for verification.

export default function ArrivalPage() {
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Cosmic Background Effect (Conceptual implementation based on image) */}
      <div className="absolute inset-0 opacity-70" style={{
        backgroundImage: 'radial-gradient(circle at center, rgba(128, 0, 128, 0.2) 0%, rgba(0, 0, 0, 0) 50%)',
        backgroundSize: 'cover',
        backgroundRepeat: 'repeat',
      }}></div>
      
      <main className="relative z-10 flex flex-col items-center justify-center h-screen text-white text-center px-4">
        {/* KNOuX Logo */}
        <div className="mb-12">
          <img src="/knoux-mark-canonical.svg" alt="KNOuX Store Logo" className="h-24 mx-auto" />
        </div>
        
        {/* Main Title */}
        <h1 className="text-7xl font-extrabold tracking-tighter mb-4">
          KNOUX STORE
        </h1>
        
        {/* Subtitle */}
        <p className="text-xl text-purple-300/80">
          Digital Headquarters
        </p>
        
        {/* Placeholder for interaction/content */}
        <div className="mt-20 text-sm text-gray-500">
          Live Responsive Canvas
        </div>
      </main>
    </div>
  );
}
