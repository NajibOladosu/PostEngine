import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Rocket, CalendarDays, Settings as SettingsIcon, Menu, X, Briefcase, Zap, User, LogOut, Loader2 } from 'lucide-react';
import { supabase } from './services/supabaseClient';
import Dashboard from './components/Dashboard';
import StrategyCenter from './components/StrategyCenter';
import ContentCalendar from './components/ContentCalendar';
import BrandProfileComponent from './components/BrandProfile';
import SettingsPage from './components/Settings';
import Auth from './components/Auth';
import { Campaign } from './types';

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
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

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
                <h2 className="text-sm font-medium text-muted-foreground">
                  {activeCampaign ? (
                    <span className="flex items-center gap-2">
                      <span className="text-foreground font-semibold">{activeCampaign.name}</span>
                    </span>
                  ) : (
                    'Dashboard'
                  )}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                Gemini 2.5 Flash Connected
              </div>
            </div>
          </header>

          <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-2">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/brand" element={<BrandProfileComponent />} />
              <Route
                path="/strategy"
                element={<StrategyCenter onCampaignCreated={setActiveCampaign} />}
              />
              <Route
                path="/calendar"
                element={<ContentCalendar campaign={activeCampaign} />}
              />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;