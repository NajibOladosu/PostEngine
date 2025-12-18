import React, { useState, useEffect } from 'react';
import { Save, Upload, Briefcase, Hash, Image as ImageIcon, Video, Palette, Check, Trash2, Globe, Sparkles, Loader2, Plus } from 'lucide-react';
import { BrandProfile } from '../types';
import { MockStore } from '../services/mockStore';
import { detectBrandIdentity } from '../services/geminiService';

// Shadcn Input Style
const inputClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block";
const buttonClass = (variant = 'primary') => `inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 ${variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`;

const BrandProfileComponent = () => {
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState<BrandProfile>({
    name: '',
    url: '',
    description: '',
    targetAudience: '',
    toneOfVoice: 'Professional & Authoritative',
    logo: null,
    colors: { primary: '#0f172a', secondary: '#f8fafc' },
    assets: { screenshots: [], videoIds: [] },
    socialHandles: { linkedin: '', twitter: '', instagram: '' }
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const existing = await MockStore.getBrandProfile();
    if (existing) setProfile(existing);
  };

  const handleSave = async () => {
    setLoading(true);
    await MockStore.saveBrandProfile(profile);
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAutoDetect = async () => {
    if (!profile.description && profile.assets.screenshots.length === 0) {
        alert("Please provide at least a description or upload screenshots first.");
        return;
    }

    setDetecting(true);
    const result = await detectBrandIdentity(
        profile.name,
        profile.url,
        profile.description,
        profile.assets.screenshots
    );
    
    setProfile(prev => ({
        ...prev,
        targetAudience: result.targetAudience,
        toneOfVoice: result.toneOfVoice
    }));
    setDetecting(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => setProfile(prev => ({ ...prev, logo: reader.result as string }));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files: File[] = Array.from(e.target.files);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          setProfile(prev => ({
            ...prev,
            assets: { ...prev.assets, screenshots: [...prev.assets.screenshots, reader.result as string] }
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeScreenshot = (index: number) => {
    setProfile(prev => ({
      ...prev,
      assets: { ...prev.assets, screenshots: prev.assets.screenshots.filter((_, i) => i !== index) }
    }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex justify-between items-center pb-6 border-b border-border">
        <div>
           <h2 className="text-3xl font-bold tracking-tight">Brand Hub</h2>
           <p className="text-muted-foreground mt-1">Manage brand identity and assets.</p>
        </div>
        <button onClick={handleSave} disabled={loading} className={buttonClass('primary')}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : saved ? <Check className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col */}
        <div className="lg:col-span-4 space-y-6">
            {/* Identity Card */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-col space-y-1.5 p-6 pb-4">
                    <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                        <Globe size={16} /> Core Identity
                    </h3>
                </div>
                <div className="p-6 pt-0 space-y-4">
                    <div>
                        <label className={labelClass}>Brand Name</label>
                        <input type="text" className={inputClass} value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} placeholder="Acme Inc." />
                    </div>
                    <div>
                        <label className={labelClass}>Website URL</label>
                        <input type="url" className={inputClass} value={profile.url} onChange={e => setProfile({...profile, url: e.target.value})} placeholder="https://..." />
                    </div>
                    <div>
                        <label className={labelClass}>Logo</label>
                        <div className="flex items-center gap-4">
                             <div className="h-16 w-16 rounded-md border border-border bg-muted flex items-center justify-center overflow-hidden">
                                {profile.logo ? <img src={profile.logo} className="h-full w-full object-contain p-2" /> : <span className="text-xs text-muted-foreground">None</span>}
                             </div>
                             <label className="cursor-pointer text-sm font-medium text-primary hover:underline">
                                Upload
                                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                             </label>
                        </div>
                    </div>
                    <div>
                        <label className={labelClass}>Brand Colors</label>
                        <div className="flex gap-2">
                             <div className="h-8 w-16 rounded border border-border overflow-hidden relative cursor-pointer">
                                <input type="color" className="absolute -top-4 -left-4 w-24 h-24 cursor-pointer" value={profile.colors.primary} onChange={e => setProfile({...profile, colors: {...profile.colors, primary: e.target.value}})} />
                             </div>
                             <div className="h-8 w-16 rounded border border-border overflow-hidden relative cursor-pointer">
                                <input type="color" className="absolute -top-4 -left-4 w-24 h-24 cursor-pointer" value={profile.colors.secondary} onChange={e => setProfile({...profile, colors: {...profile.colors, secondary: e.target.value}})} />
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Social Handles */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                 <div className="flex flex-col space-y-1.5 p-6 pb-4">
                    <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                        <Hash size={16} /> Social Handles
                    </h3>
                </div>
                <div className="p-6 pt-0 space-y-3">
                    <input className={inputClass} placeholder="LinkedIn URL" value={profile.socialHandles?.linkedin} onChange={e => setProfile({...profile, socialHandles: {...profile.socialHandles, linkedin: e.target.value}})} />
                    <input className={inputClass} placeholder="@twitter_handle" value={profile.socialHandles?.twitter} onChange={e => setProfile({...profile, socialHandles: {...profile.socialHandles, twitter: e.target.value}})} />
                    <input className={inputClass} placeholder="@instagram_handle" value={profile.socialHandles?.instagram} onChange={e => setProfile({...profile, socialHandles: {...profile.socialHandles, instagram: e.target.value}})} />
                </div>
            </div>
        </div>

        {/* Right Col */}
        <div className="lg:col-span-8 space-y-6">
            {/* Strategy Card */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-4">
                     <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                        <Palette size={16} /> Strategic Context
                    </h3>
                    <button onClick={handleAutoDetect} disabled={detecting} className="text-xs flex items-center gap-1 text-primary hover:text-primary/80 disabled:opacity-50">
                        {detecting ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                        Auto-Detect
                    </button>
                </div>
                <div className="p-6 pt-0 space-y-4">
                    <div>
                        <label className={labelClass}>Description / Elevator Pitch</label>
                        <textarea 
                            className={`${inputClass} min-h-[100px] resize-none py-3`} 
                            placeholder="Describe your SaaS product..."
                            value={profile.description}
                            onChange={e => setProfile({...profile, description: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label className={labelClass}>Target Audience</label>
                            <textarea 
                                className={`${inputClass} min-h-[100px] resize-none py-3`} 
                                placeholder="Who are you selling to?"
                                value={profile.targetAudience}
                                onChange={e => setProfile({...profile, targetAudience: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Tone of Voice</label>
                            <textarea 
                                className={`${inputClass} min-h-[100px] resize-none py-3`} 
                                placeholder="How do you sound?"
                                value={profile.toneOfVoice}
                                onChange={e => setProfile({...profile, toneOfVoice: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Assets */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                 <div className="flex flex-col space-y-1.5 p-6 pb-4">
                    <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                        <ImageIcon size={16} /> Asset Library
                    </h3>
                    <p className="text-sm text-muted-foreground">Upload UI screenshots for Vision analysis.</p>
                </div>
                <div className="p-6 pt-0">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        <label className="flex flex-col items-center justify-center aspect-video rounded-md border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/50 transition-colors cursor-pointer">
                            <Plus className="h-6 w-6 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground font-medium mt-2">Add New</span>
                            <input type="file" multiple accept="image/*" onChange={handleScreenshotUpload} className="hidden" />
                        </label>
                        {profile.assets.screenshots.map((src, i) => (
                            <div key={i} className="group relative aspect-video rounded-md overflow-hidden bg-muted border border-border">
                                <img src={src} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button onClick={() => removeScreenshot(i)} className="text-white hover:text-red-400">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BrandProfileComponent;