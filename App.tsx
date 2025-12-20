import { useState, useEffect, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Rocket, CalendarDays, Settings as SettingsIcon, Menu, X, Briefcase, Zap, User, LogOut, Loader2, ChevronDown, Plus, Check } from 'lucide-react';
import { supabase } from './services/supabaseClient';
import { SupabaseService } from './services/supabaseService';
import Dashboard from './components/Dashboard';
import StrategyCenter from './components/StrategyCenter';
import ContentCalendar from './components/ContentCalendar';
import BrandProfileComponent from './components/BrandProfile';
import SettingsPage from './components/Settings';
import Auth from './components/Auth';
import { Campaign, BrandProfile } from './types';

// Shadcn-style button/link classes
const sidebarItemClass = (isActive: boolean) => `
  group flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors 
  ${isActive
    ? 'bg-secondary text-secondary-foreground'
    : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
  }
`;

const SidebarItem = ({ to, icon: Icon, label }: any) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} className={sidebarItemClass(isActive)}>
      <Icon size={16} className={isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'} />
      {label}
    </Link>
  );
};

const App = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [activeBrand, setActiveBrand] = useState<BrandProfile | null>(null);
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);
  const [brandSelectorOpen, setBrandSelectorOpen] = useState(false);
  const [campaignSelectorOpen, setCampaignSelectorOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const isDataLoading = useRef(false);
  const dataLoaded = useRef(false);

  const handleSetActiveCampaign = useCallback((campaign: Campaign | null) => {
    setActiveCampaign(campaign);
    if (campaign) {
      localStorage.setItem('activeCampaign', JSON.stringify(campaign));
    } else {
      localStorage.removeItem('activeCampaign');
    }
  }, []);

  const handleSetActiveBrand = useCallback(async (brand: BrandProfile | null) => {
    if (!brand) {
      setActiveBrand(null);
      setCampaigns([]);
      handleSetActiveCampaign(null);
      localStorage.removeItem('activeBrandId');
      return;
    }

    // If we're setting a brand that doesn't have assets loaded, fetch them now
    let fullBrand = brand;
    if (!brand.assets || brand.assets.screenshots.length === 0) {
      const result = await SupabaseService.getBrand(brand.id!);
      if (result) fullBrand = result;
    }

    setActiveBrand(fullBrand);
    localStorage.setItem('activeBrandId', fullBrand.id!);

    // Fetch campaigns for this brand
    const fetchedCampaigns = await SupabaseService.getCampaigns(fullBrand.id!);
    setCampaigns(fetchedCampaigns);

    // Select first campaign or restored campaign
    const savedCampaignStr = localStorage.getItem('activeCampaign');
    let restored = false;
    if (savedCampaignStr) {
      try {
        const saved = JSON.parse(savedCampaignStr);
        if (saved.brandId === fullBrand.id) {
          const exists = fetchedCampaigns.find(c => c.id === saved.id);
          if (exists) {
            handleSetActiveCampaign(exists);
            restored = true;
          }
        }
      } catch (e) { }
    }

    if (!restored) {
      handleSetActiveCampaign(fetchedCampaigns[0] || null);
    }
  }, [handleSetActiveCampaign]);

  const loadData = useCallback(async () => {
    if (isDataLoading.current || dataLoaded.current) return;
    isDataLoading.current = true;

    try {
      const fetchedBrands = await SupabaseService.getBrands();
      setBrands(fetchedBrands);

      if (fetchedBrands.length > 0) {
        const savedBrandId = localStorage.getItem('activeBrandId');
        const brandToSet = fetchedBrands.find(b => b.id === savedBrandId) || fetchedBrands[0];
        await handleSetActiveBrand(brandToSet);
      } else {
        setLoading(false);
      }
      dataLoaded.current = true;
    } catch (err) {
      console.error("Error in loadData:", err);
    } finally {
      isDataLoading.current = false;
      setLoading(false);
    }
  }, [handleSetActiveBrand]);

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session: initialSession } } = await supabase.auth.getSession();
      setSession(initialSession);
      if (initialSession) {
        await loadData();
      } else {
        setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session && !dataLoaded.current) {
        loadData();
      }
    });

    return () => subscription.unsubscribe();
  }, [loadData]);



  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-sm text-muted-foreground animate-pulse font-medium">Initializing GrowthEngine...</p>
      </div>
    );
  }

  if (!session) {
    return <Auth onAuthComplete={() => { }} />;
  }

  return (
    <HashRouter>
      <div className="flex h-screen bg-background overflow-hidden font-sans text-foreground">
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}>
          <div className="h-full flex flex-col">
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                  <Zap size={18} fill="currentColor" />
                </div>
                <div>
                  <h1 className="text-lg font-bold tracking-tight leading-none">GrowthEngine</h1>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">AI Marketing Agent</p>
                </div>
              </div>
              <button className="lg:hidden absolute top-4 right-4 text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 py-6 px-4 space-y-6 overflow-y-auto custom-scrollbar">
              {/* Brand Selector */}
              <div className="px-3">
                <div className="relative">
                  <button
                    onClick={() => setBrandSelectorOpen(!brandSelectorOpen)}
                    className="w-full flex items-center justify-between p-2 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors text-sm font-medium"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-6 w-6 rounded bg-primary/20 flex items-center justify-center text-primary shrink-0">
                        {activeBrand?.logo ? <img src={activeBrand.logo} className="h-full w-full object-contain p-0.5" /> : <Briefcase size={12} />}
                      </div>
                      <span className="truncate">{activeBrand?.name || "Select Brand"}</span>
                    </div>
                    <ChevronDown size={14} className={`transition-transform duration-200 ${brandSelectorOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {brandSelectorOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 p-1 rounded-lg border border-border bg-popover shadow-lg z-50 animate-in fade-in zoom-in-95 duration-200">
                      {brands.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => {
                            handleSetActiveBrand(b);
                            setBrandSelectorOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-md text-sm transition-colors ${activeBrand?.id === b.id ? 'bg-secondary text-secondary-foreground' : 'hover:bg-secondary/50'}`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="h-5 w-5 rounded bg-muted flex items-center justify-center shrink-0">
                              {b.logo ? <img src={b.logo} className="h-full w-full object-contain p-0.5" /> : <Briefcase size={10} />}
                            </div>
                            <span className="truncate">{b.name}</span>
                          </div>
                          {activeBrand?.id === b.id && <Check size={14} className="text-primary" />}
                        </button>
                      ))}
                      <Link
                        to="/brand"
                        onClick={() => {
                          handleSetActiveBrand(null); // Clear for "New Brand" mode
                          setBrandSelectorOpen(false);
                        }}
                        className="w-full flex items-center gap-3 p-2 rounded-md text-sm text-primary hover:bg-primary/10 transition-colors border-t border-border mt-1 pt-2"
                      >
                        <Plus size={14} />
                        <span>Create New Brand</span>
                      </Link>
                    </div>
                  )}

                  {/* Campaign Selector (only if brand selected) */}
                  {activeBrand && (
                    <div className="mt-3 relative">
                      <button
                        onClick={() => setCampaignSelectorOpen(!campaignSelectorOpen)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg border transition-all text-sm font-medium ${activeCampaign ? 'bg-primary/5 border-primary/20 text-foreground' : 'bg-muted/10 border-border text-muted-foreground'}`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className={`h-6 w-6 rounded flex items-center justify-center shrink-0 ${activeCampaign ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            <Rocket size={12} />
                          </div>
                          <span className="truncate">{activeCampaign?.name || "Select Strategy"}</span>
                        </div>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${campaignSelectorOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {campaignSelectorOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 p-1 rounded-lg border border-border bg-popover shadow-lg z-[60] animate-in fade-in zoom-in-95 duration-200">
                          {campaigns.length > 0 ? (
                            campaigns.map((c) => (
                              <button
                                key={c.id}
                                onClick={() => {
                                  handleSetActiveCampaign(c);
                                  setCampaignSelectorOpen(false);
                                }}
                                className={`w-full flex items-center justify-between p-2 rounded-md text-sm transition-colors ${activeCampaign?.id === c.id ? 'bg-secondary text-secondary-foreground' : 'hover:bg-secondary/50'}`}
                              >
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <span className="truncate">{c.name}</span>
                                </div>
                                {activeCampaign?.id === c.id && <Check size={14} className="text-primary" />}
                              </button>
                            ))
                          ) : (
                            <div className="p-3 text-center text-xs text-muted-foreground italic">
                              No campaigns found.
                            </div>
                          )}
                          <Link
                            to="/strategy"
                            onClick={() => setCampaignSelectorOpen(false)}
                            className="w-full flex items-center gap-3 p-2 rounded-md text-sm text-primary hover:bg-primary/10 transition-colors border-t border-border mt-1 pt-2"
                          >
                            <Plus size={14} />
                            <span>Launch New Strategy</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Platform</h3>
                <nav className="space-y-1">
                  <SidebarItem to="/" icon={LayoutDashboard} label="Overview" />
                  <SidebarItem to="/brand" icon={Briefcase} label="Brand Hub" />
                </nav>
              </div>

              <div>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Growth</h3>
                <nav className="space-y-1">
                  <SidebarItem to="/strategy" icon={Rocket} label="Strategy Center" />
                  <SidebarItem to="/calendar" icon={CalendarDays} label="Content Calendar" />
                </nav>
              </div>

              <div>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Configuration</h3>
                <nav className="space-y-1">
                  <SidebarItem to="/settings" icon={SettingsIcon} label="Settings" />
                </nav>
              </div>
            </div>

            <div className="p-4 border-t border-border bg-secondary/20">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center border border-border">
                  <User size={16} className="text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{session.user.user_metadata?.full_name || session.user.email}</p>
                  <p className="text-xs text-muted-foreground truncate uppercase tracking-tighter font-bold">Account Holder</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
                  title="Sign Out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-muted/20">
          <header className="sticky top-0 z-40 w-full h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border px-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="lg:hidden text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(true)}>
                <Menu size={20} />
              </button>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <span className="text-foreground font-semibold">{activeBrand?.name || 'Dashboard'}</span>
                  {activeCampaign && (
                    <>
                      <ChevronRight size={14} className="text-muted-foreground/50" />
                      <span className="text-muted-foreground">{activeCampaign.name}</span>
                    </>
                  )}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full shadow-sm">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                Gemini 2.0 Flash Active
              </div>
            </div>
          </header>

          <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-2">
            <Routes>
              <Route path="/" element={<Dashboard onSelectCampaign={handleSetActiveCampaign} activeCampaignId={activeCampaign?.id} brand={activeBrand} />} />
              <Route path="/brand" element={<BrandProfileComponent brand={activeBrand} onBrandUpdated={loadData} />} />
              <Route
                path="/strategy"
                element={<StrategyCenter onCampaignCreated={handleSetActiveCampaign} brand={activeBrand} />}
              />
              <Route
                path="/calendar"
                element={<ContentCalendar campaign={activeCampaign} brand={activeBrand} />}
              />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Dashboard onSelectCampaign={handleSetActiveCampaign} activeCampaignId={activeCampaign?.id} brand={activeBrand} />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

const ChevronRight = ({ size, className }: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export default App;