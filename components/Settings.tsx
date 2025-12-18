import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Linkedin, Twitter, Instagram, CheckCircle, XCircle, Save, Globe, AlertTriangle } from 'lucide-react';
import { SupabaseService } from '../services/supabaseService';
import { BrandProfile } from '../types';

const SettingsPage = () => {
  const [profile, setProfile] = useState<BrandProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const p = await SupabaseService.getBrandProfile();
    setProfile(p);
  };

  const handleToggleConnection = (platform: 'linkedin' | 'twitter' | 'instagram') => {
    if (!profile) return;
    const currentStatus = profile.connections?.[platform] || false;

    setProfile({
      ...profile,
      connections: {
        ...(profile.connections || { linkedin: false, twitter: false, instagram: false }),
        [platform]: !currentStatus
      }
    });
  };

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await SupabaseService.saveBrandProfile(profile);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return <div className="p-12 text-center text-muted-foreground">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground mt-1">Configure integrations and agent behavior.</p>
      </div>

      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col space-y-1.5 p-6 border-b border-border bg-muted/20">
          <h3 className="font-semibold leading-none tracking-tight">Connected Platforms</h3>
          <p className="text-sm text-muted-foreground">Manage social media API connections.</p>
        </div>

        <div className="p-0">
          {/* LinkedIn */}
          <div className="flex items-center justify-between p-6 border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-md bg-[#0077b5]/10 flex items-center justify-center">
                <Linkedin size={20} className="text-[#0077b5]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium leading-none">LinkedIn</h4>
                <p className="text-sm text-muted-foreground">Personal Profile & Company Page</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleConnection('linkedin')}
              className={`inline-flex h-9 items-center justify-center rounded-md border px-4 py-2 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${profile.connections?.linkedin
                  ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-input bg-background hover:bg-accent hover:text-accent-foreground'
                }`}
            >
              {profile.connections?.linkedin ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Twitter */}
          <div className="flex items-center justify-between p-6 border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-md bg-black/10 flex items-center justify-center">
                <Twitter size={20} className="text-black dark:text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium leading-none">X (Twitter)</h4>
                <p className="text-sm text-muted-foreground">Auto-posting & Threads</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleConnection('twitter')}
              className={`inline-flex h-9 items-center justify-center rounded-md border px-4 py-2 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${profile.connections?.twitter
                  ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-input bg-background hover:bg-accent hover:text-accent-foreground'
                }`}
            >
              {profile.connections?.twitter ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Instagram */}
          <div className="flex items-center justify-between p-6 border-b border-border last:border-0 hover:bg-muted/10 transition-colors">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-md bg-pink-500/10 flex items-center justify-center">
                <Instagram size={20} className="text-pink-600" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium leading-none">Instagram</h4>
                <p className="text-sm text-muted-foreground">Reels & Carousels</p>
              </div>
            </div>
            <button
              onClick={() => handleToggleConnection('instagram')}
              className={`inline-flex h-9 items-center justify-center rounded-md border px-4 py-2 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${profile.connections?.instagram
                  ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-input bg-background hover:bg-accent hover:text-accent-foreground'
                }`}
            >
              {profile.connections?.instagram ? 'Connected' : 'Connect'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-500/10 px-4 py-2 rounded-md border border-amber-500/20">
          <AlertTriangle size={16} />
          <span>API keys are secured via environment variables.</span>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-8 py-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? 'Saving...' : success ? 'Saved!' : 'Save Configuration'}
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;