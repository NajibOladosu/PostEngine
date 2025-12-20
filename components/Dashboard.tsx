import { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import { ArrowUpRight, Eye, TrendingUp, CalendarDays, BarChart3, PieChart, Target, Briefcase, Plus, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SupabaseService } from '../services/supabaseService';
import { Post, BrandProfile } from '../types';

const Dashboard = ({ onSelectCampaign, activeCampaignId, brand }: { onSelectCampaign: (c: any) => void, activeCampaignId?: string, brand: BrandProfile | null }) => {
  const [stats, setStats] = useState({
    campaigns: [] as any[],
    posts: 0,
    chartData: [] as any[],
    platformData: [] as any[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!brand?.id) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      try {
        const [campaigns, posts] = await Promise.all([
          SupabaseService.getCampaigns(brand.id),
          SupabaseService.getPosts(undefined, brand.id)
        ]);

        // Process Chart Data (Last 7 days of scheduled posts)
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return {
            name: days[d.getDay()],
            fullDate: d.toLocaleDateString(),
            count: 0,
            impressions: 0
          };
        });

        posts.forEach((post: Post) => {
          const postDate = new Date(post.scheduledTime).toLocaleDateString();
          const dayBucket = last7Days.find(d => d.fullDate === postDate);
          if (dayBucket) {
            dayBucket.count += 1;
            dayBucket.impressions += Math.floor(Math.random() * 50) + 10; // Simulated est. reach
          }
        });

        // Platform distribution
        const platformMap: Record<string, number> = {};
        posts.forEach(p => {
          platformMap[p.platform] = (platformMap[p.platform] || 0) + 1;
        });
        const platformData = Object.entries(platformMap).map(([name, value]) => ({ name, value }));

        setStats({
          campaigns: campaigns,
          posts: posts.length,
          chartData: last7Days,
          platformData
        });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [brand?.id]);

  if (!brand) {
    return (
      <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center px-4 shadow-sm">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
          <Briefcase className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold tracking-tight mb-2">No Brand Selected</h3>
        <p className="text-muted-foreground mb-4 max-w-md mx-auto">Create or select a brand from the sidebar to view your growth metrics.</p>
        <Link to="/brand" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md">
          Setup New Brand <Plus className="ml-2 h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Campaigns" value={stats.campaigns.length} icon={Target} trend="+12%" />
        <StatCard title="Scheduled Posts" value={stats.posts} icon={CalendarDays} trend="+5%" />
        <StatCard title="Est. Reach" value="2.4k" icon={Eye} trend="+18%" />
        <StatCard title="Engagement" value="4.2%" icon={TrendingUp} trend="+2%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/20">
            <h3 className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wider text-muted-foreground">
              <BarChart3 size={14} className="text-primary" />
              Content Performance
            </h3>
          </div>
          <div className="p-6 h-[300px]">
            {loading ? (
              <div className="h-full w-full flex items-center justify-center">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Platform Dist */}
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/20">
            <h3 className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wider text-muted-foreground">
              <PieChart size={14} className="text-primary" />
              Platform Reach
            </h3>
          </div>
          <div className="p-6 h-[300px]">
            {loading ? (
              <div className="h-full w-full flex items-center justify-center">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : stats.platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.platformData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 600 }} width={80} />
                  <Tooltip cursor={{ fill: 'hsl(var(--muted)/0.2)' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm opacity-60 italic">
                No post data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20">
          <h3 className="text-sm font-bold flex items-center gap-2 uppercase tracking-wide">
            <Target size={16} className="text-primary" />
            Recent Campaigns
          </h3>
          <Link to="/strategy" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
            Create New <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-border">
          {stats.campaigns.length > 0 ? (
            stats.campaigns.map((c) => (
              <div
                key={c.id}
                className={`flex items-center justify-between p-4 px-6 hover:bg-muted/10 transition-colors ${activeCampaignId === c.id ? 'bg-primary/5' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center border shadow-sm ${activeCampaignId === c.id ? 'bg-primary text-primary-foreground border-primary/20' : 'bg-background border-border text-muted-foreground'}`}>
                    <Rocket size={20} className={activeCampaignId === c.id ? 'animate-pulse' : ''} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">{c.name}</h4>
                    <p className="text-xs text-muted-foreground">Generated {new Date(c.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to="/calendar"
                    onClick={() => onSelectCampaign(c)}
                    className={`inline-flex items-center justify-center rounded-md text-xs font-medium h-8 px-3 transition-colors ${activeCampaignId === c.id
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border'
                      }`}
                  >
                    {activeCampaignId === c.id ? 'View Calendar' : 'Select'}
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="text-muted-foreground text-sm italic">No campaigns found for this brand yet.</p>
              <Link to="/strategy" className="mt-4 inline-flex items-center text-primary text-sm font-medium hover:underline">
                Launch your first strategy →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-2">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">
        <Icon size={18} />
      </div>
      <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">{trend}</span>
    </div>
    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
    <div className="flex items-baseline gap-2 mt-1">
      <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
    </div>
  </div>
);

export default Dashboard;