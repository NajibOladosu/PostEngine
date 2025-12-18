import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import { ArrowUpRight, Eye, TrendingUp, CalendarDays, BarChart3, PieChart } from 'lucide-react';
import { SupabaseService } from '../services/supabaseService';
import { Post } from '../types';

const StatCard = ({ title, value, change, icon: Icon, colorClass = "text-emerald-600", bgColorClass = "bg-emerald-500/10" }: any) => (
  <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
    <div className="p-6">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <h3 className="tracking-tight text-sm font-medium text-muted-foreground">{title}</h3>
        <Icon size={16} className="text-muted-foreground" />
      </div>
      <div className="flex items-baseline justify-between pt-2">
        <div className="text-2xl font-bold">{value}</div>
        <div className={`text-xs font-medium ${colorClass} flex items-center ${bgColorClass} px-2 py-0.5 rounded-full`}>
          <ArrowUpRight size={12} className="mr-1" />
          {change}
        </div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    campaigns: 0,
    posts: 0,
    chartData: [] as any[],
    platformData: [] as any[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [campaigns, posts] = await Promise.all([
          SupabaseService.getCampaigns(),
          SupabaseService.getPosts()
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
          campaigns: campaigns.length,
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
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Overview</h2>
          <p className="text-muted-foreground mt-1">Real-time performance from your database.</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
        >
          Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Active Campaigns" value={loading ? "..." : stats.campaigns} change="Live" icon={TrendingUp} colorClass="text-blue-600" bgColorClass="bg-blue-500/10" />
        <StatCard title="Total Posts" value={loading ? "..." : stats.posts} change="Stored" icon={CalendarDays} colorClass="text-purple-600" bgColorClass="bg-purple-500/10" />
        <StatCard title="Estimated Reach" value={loading ? "..." : `${stats.posts * 25}+`} change="Organic" icon={Eye} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart Card 1 */}
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="text-lg font-semibold leading-none tracking-tight">Growth Velocity</h3>
            <p className="text-sm text-muted-foreground">Post generation frequency (7D)</p>
          </div>
          <div className="p-6 pt-0 pl-0">
            <div className="h-[300px] w-full">
              {stats.posts === 0 && !loading ? (
                <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground/40 gap-2">
                  <BarChart3 size={40} strokeWidth={1} />
                  <p className="text-xs font-medium uppercase tracking-widest">No Activity Yet</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: 'hsl(var(--foreground))'
                      }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} name="Posts" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Chart Card 2 */}
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="text-lg font-semibold leading-none tracking-tight">Estimated Impact</h3>
            <p className="text-sm text-muted-foreground">Cumulative reach potential per day</p>
          </div>
          <div className="p-6 pt-0 pl-0">
            <div className="h-[300px] w-full">
              {stats.posts === 0 && !loading ? (
                <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground/40 gap-2">
                  <PieChart size={40} strokeWidth={1} />
                  <p className="text-xs font-medium uppercase tracking-widest">Awaiting Content</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }} barSize={24}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))' }}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: 'hsl(var(--foreground))'
                      }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Bar dataKey="impressions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} opacity={0.8} name="Reach" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;