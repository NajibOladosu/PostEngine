import React, { useState } from 'react';
import { Download } from 'lucide-react';

interface AssetGeneratorProps {
  headline: string;
  subtext: string;
  brandColor?: string;
  logoUrl?: string;
  styleTemplate: 'modern' | 'retro' | 'professional';
  onSave: (dataUrl: string) => void;
}

const AssetGenerator: React.FC<AssetGeneratorProps> = ({ 
  headline, 
  subtext, 
  brandColor = '#0f172a', 
  logoUrl,
  styleTemplate,
  onSave
}) => {
  
  const getStyleClasses = () => {
    switch (styleTemplate) {
      case 'retro':
        return 'bg-[#f0e7db] font-serif border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]';
      case 'professional':
        return 'bg-slate-900 text-white font-sans border border-slate-800';
      case 'modern':
      default:
        return 'bg-gradient-to-br from-white to-slate-50 font-sans border border-slate-200 shadow-xl';
    }
  };

  const getTextClasses = () => {
    switch (styleTemplate) {
      case 'retro': return 'text-black';
      case 'professional': return 'text-slate-100';
      default: return 'text-slate-900';
    }
  };

  return (
    <div className="w-[400px] h-[400px] bg-white">
      {/* The Visual Card */}
      <div 
        className={`w-full h-full flex flex-col justify-center items-center p-8 text-center relative overflow-hidden ${getStyleClasses()}`}
      >
         {/* Decorative Elements based on style */}
         {styleTemplate === 'modern' && (
           <>
             <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
             <div className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl translate-x-1/4 translate-y-1/4" />
           </>
         )}
         
         {styleTemplate === 'professional' && (
             <>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
             </>
         )}

         {/* Logo Rendering */}
         {logoUrl && (
             <div className="absolute top-6 left-6 z-20">
                 <img src={logoUrl} alt="brand" className="h-8 object-contain drop-shadow-sm" />
             </div>
         )}

         <div className="z-10 relative">
             <h2 className={`text-2xl font-bold mb-4 leading-tight tracking-tight ${getTextClasses()}`}>
               {headline || "Your Compelling Hook Here"}
             </h2>
             <div className={`w-12 h-1 mx-auto mb-4 rounded-full ${styleTemplate === 'retro' ? 'bg-black' : 'bg-blue-500'}`}></div>
             <p className={`text-sm font-medium opacity-80 ${getTextClasses()}`}>
               {subtext || "Supporting value proposition goes here."}
             </p>
         </div>
         
         <div className="absolute bottom-6 right-6 flex items-center gap-2 z-10">
            {!logoUrl && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brandColor }}></div>}
            <span className={`text-[10px] font-bold tracking-[0.2em] uppercase opacity-50 ${getTextClasses()}`}>GrowthEngine</span>
         </div>
      </div>
    </div>
  );
};

export default AssetGenerator;