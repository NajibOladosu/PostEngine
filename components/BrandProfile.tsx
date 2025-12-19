import React, { useState, useEffect } from 'react';
import { Save, Briefcase, Hash, Image as ImageIcon, Palette, Check, Trash2, Globe, Sparkles, Loader2, Plus } from 'lucide-react';
import { BrandProfile } from '../types';
import { SupabaseService } from '../services/supabaseService';
import { detectBrandIdentity } from '../services/geminiService';

// Shadcn Input Style
const inputClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block";
const buttonClass = (variant = 'primary') => `inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 ${variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`;

const BrandProfileComponent = ({ brand, onBrandUpdated }: { brand: BrandProfile | null, onBrandUpdated: () => void }) => {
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
    socialHandles: { linkedin: '', twitter: '', instagram: '' },
    connections: { linkedin: true, twitter: true, instagram: true }
  });

  useEffect(() => {
    if (brand) {
      setProfile(brand);
    } else {
      setProfile({
        name: '',
        url: '',
        description: '',
        targetAudience: '',
        toneOfVoice: 'Professional & Authoritative',
        logo: null,
        colors: { primary: '#0f172a', secondary: '#f8fafc' },
        assets: { screenshots: [], videoIds: [] },
        socialHandles: { linkedin: '', twitter: '', instagram: '' },
        connections: { linkedin: true, twitter: true, instagram: true }
      });
    }
  }, [brand]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await SupabaseService.saveBrand(profile);
      setSaved(true);
      onBrandUpdated();
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      console.error('Save error:', err);
      alert('Failed to save brand: ' + err.message);
    } finally {
      setLoading(false);
    }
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
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex justify-between items-center pb-6 border-b border-border">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{brand ? 'Brand Settings' : 'Create New Brand'}</h2>
          <p className="text-muted-foreground mt-1">{brand ? `Managing ${brand.name}` : 'Set up a new brand identity for your campaigns.'}</p>
        </div>
        <button onClick={handleSave} disabled={loading} className={buttonClass('primary')}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : saved ? <Check className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
          {saved ? 'Saved' : brand ? 'Save Changes' : 'Create Brand'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Col */}
        <div className="lg:col-span-4 space-y-6">
          {/* Identity Card */}
          <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="flex flex-col space-y-1.5 p-6 pb-4 bg-muted/20 border-b border-border">
              <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                <Globe size={16} className="text-primary" /> Core Identity
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={labelClass}>Brand Name</label>
                <input type="text" className={inputClass} value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Acme Inc." />
              </div>
              <div>
                <label className={labelClass}>Website URL</label>
                <input type="url" className={inputClass} value={profile.url} onChange={e => setProfile({ ...profile, url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className={labelClass}>Logo</label>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-md border border-border bg-muted flex items-center justify-center overflow-hidden shadow-inner">
                    {profile.logo ? <img src={profile.logo} className="h-full w-full object-contain p-2" /> : <Briefcase size={20} className="text-muted-foreground/50" />}
                  </div>
                  <label className="cursor-pointer text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                    Upload Logo
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                </div>
              </div>
              <div>
                <label className={labelClass}>Brand Colors</label>
                <div className="flex gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="h-10 w-20 rounded-md border border-border overflow-hidden relative cursor-pointer shadow-sm">
                      <input type="color" className="absolute -top-4 -left-4 w-28 h-28 cursor-pointer" value={profile.colors.primary} onChange={e => setProfile({ ...profile, colors: { ...profile.colors, primary: e.target.value } })} />
                    </div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase text-center mt-1">Primary</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="h-10 w-20 rounded-md border border-border overflow-hidden relative cursor-pointer shadow-sm">
                      <input type="color" className="absolute -top-4 -left-4 w-28 h-28 cursor-pointer" value={profile.colors.secondary} onChange={e => setProfile({ ...profile, colors: { ...profile.colors, secondary: e.target.value } })} />
                    </div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase text-center mt-1">Secondary</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Handles */}
          <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="flex flex-col space-y-1.5 p-6 pb-4 bg-muted/20 border-b border-border">
              <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                <Hash size={16} className="text-primary" /> Social Channels
              </h3>
            </div>
            <div className="p-6 space-y-3">
              <input className={inputClass} placeholder="LinkedIn URL" value={profile.socialHandles?.linkedin} onChange={e => setProfile({ ...profile, socialHandles: { ...profile.socialHandles, linkedin: e.target.value } })} />
              <input className={inputClass} placeholder="@twitter_handle" value={profile.socialHandles?.twitter} onChange={e => setProfile({ ...profile, socialHandles: { ...profile.socialHandles, twitter: e.target.value } })} />
              <input className={inputClass} placeholder="@instagram_handle" value={profile.socialHandles?.instagram} onChange={e => setProfile({ ...profile, socialHandles: { ...profile.socialHandles, instagram: e.target.value } })} />
            </div>
          </div>
        </div>

        {/* Right Col */}
        <div className="lg:col-span-8 space-y-6">
          {/* Strategy Card */}
          <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-4 bg-muted/20 border-b border-border">
              <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                <Sparkles size={16} className="text-primary fill-primary/20" /> AI Insights & Strategy
              </h3>
              <button onClick={handleAutoDetect} disabled={detecting} className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 transition-colors disabled:opacity-50">
                {detecting ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                Generate Strategy
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className={labelClass}>Brand Description / Mission</label>
                <textarea
                  className={`${inputClass} min-h-[120px] resize-none py-3 shadow-inner`}
                  placeholder="What does your company do? What is your core value proposition?"
                  value={profile.description}
                  onChange={e => setProfile({ ...profile, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Target Audience</label>
                  <textarea
                    className={`${inputClass} min-h-[100px] resize-none py-3 shadow-inner`}
                    placeholder="Who are your ideal customers?"
                    value={profile.targetAudience}
                    onChange={e => setProfile({ ...profile, targetAudience: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tone & Voice</label>
                  <textarea
                    className={`${inputClass} min-h-[100px] resize-none py-3 shadow-inner`}
                    placeholder="How should the AI sound when writing for you?"
                    value={profile.toneOfVoice}
                    onChange={e => setProfile({ ...profile, toneOfVoice: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Asset Library */}
          <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="flex flex-col space-y-1.5 p-6 pb-4 bg-muted/20 border-b border-border">
              <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                <ImageIcon size={16} className="text-primary" /> Visual Asset Library
              </h3>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Training Data for Vision AI</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group">
                  <Plus className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-[10px] text-muted-foreground font-bold uppercase mt-2">Add Assets</span>
                  <input type="file" multiple accept="image/*" onChange={handleScreenshotUpload} className="hidden" />
                </label>
                {profile.assets.screenshots.map((src, i) => (
                  <div key={i} className="group relative aspect-square rounded-xl overflow-hidden bg-muted border border-border shadow-sm">
                    <img src={src} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-4">
                      <button onClick={() => removeScreenshot(i)} className="text-white hover:text-red-400 p-2 bg-white/10 backdrop-blur-md rounded-full transition-colors shadow-lg">
                        <Trash2 size={16} />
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