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
    <div className="w-[400px] h-[400px] bg-white overflow-hidden">
      {/* The Visual Card */}
      <div
        className={`w-full h-full flex flex-col justify-center items-center p-10 text-center relative overflow-hidden ${getStyleClasses()}`}
      >
        {/* Decorative Elements based on style */}
        {styleTemplate === 'modern' && (
          <>
            <div className="absolute top-0 left-0 w-48 h-48 bg-primary/20 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] translate-x-1/4 translate-y-1/4" />
            <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]"></div>
          </>
        )}

        {styleTemplate === 'professional' && (
          <>
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800"></div>
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
          </>
        )}

        {/* Logo Rendering */}
        {logoUrl && (
          <div className="absolute top-8 left-8 z-30">
            <img src={logoUrl} alt="brand" className="h-10 object-contain drop-shadow-md" />
          </div>
        )}

        <div className="z-20 relative max-w-[320px]">
          <h2 className={`text-3xl font-extrabold mb-6 leading-[1.1] tracking-tight ${getTextClasses()} drop-shadow-sm`}>
            {headline || "Your Compelling Hook Here"}
          </h2>
          <div className={`w-16 h-1.5 mx-auto mb-6 rounded-full ${styleTemplate === 'retro' ? 'bg-black' : 'bg-primary'}`}></div>
          <p className={`text-base font-semibold leading-relaxed opacity-90 ${getTextClasses()}`}>
            {subtext || "Supporting value proposition goes here."}
          </p>
        </div>

        <div className="absolute bottom-8 right-8 flex items-center gap-3 z-20">
          {!logoUrl && <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: brandColor }}></div>}
          <span className={`text-[12px] font-black tracking-[0.25em] uppercase opacity-40 ${getTextClasses()}`}>GrowthEngine</span>
        </div>
      </div>
    </div>
  );
};

export default AssetGenerator;