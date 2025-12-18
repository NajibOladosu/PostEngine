
import React, { useEffect, useState } from 'react';
import { Campaign, Post, PostStatus, StrategyType, Platform, AssetType, DriveVideo, BrandProfile } from '../types';
import { SupabaseService } from '../services/supabaseService';
import { generatePostContent } from '../services/geminiService';
import AssetGenerator from './AssetGenerator';
import { Calendar, RefreshCw, Linkedin, Twitter, Instagram, Video, Image as ImageIcon, Type, Loader2, PlayCircle, Share2, Layers, Clock, MoreVertical, FileText, ChevronRight, Download, Filter, CalendarDays, Zap, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';

const buttonClass = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80";

interface ContentCalendarProps {
    campaign: Campaign | null;
}

const ContentCalendar: React.FC<ContentCalendarProps> = ({ campaign }) => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null);
    const [generatingId, setGeneratingId] = useState<string | null>(null);
    const [showSetup, setShowSetup] = useState(false);
    const [duration, setDuration] = useState(7);
    const [activePlatformFilter, setActivePlatformFilter] = useState<'ALL' | Platform>('ALL');

    useEffect(() => {
        const init = async () => {
            const bp = await SupabaseService.getBrandProfile();
            setBrandProfile(bp);
            if (campaign) {
                loadPosts();
            }
        };
        init();
    }, [campaign]);

    const loadPosts = async () => {
        if (!campaign) return;
        const existing = await SupabaseService.getPosts(campaign.id);
        if (existing.length === 0) {
            // Instead of auto-generating, show setup view
            setShowSetup(true);
        } else {
            setPosts(existing);
            setShowSetup(false);
        }
    };

    const handleGenerateSchedule = async () => {
        if (!campaign) return;
        const newSchedule = await SupabaseService.generateSchedule(campaign.id, duration);
        setPosts(newSchedule);
        setShowSetup(false);
    };

    const handleGenerateContent = async (post: Post) => {
        if (!campaign?.analysis) return;
        setGeneratingId(post.id);

        const content = await generatePostContent(post.platform, post.strategy, campaign.analysis, brandProfile);

        const updatedPost = { ...post, content, status: PostStatus.SCHEDULED };
        await SupabaseService.savePost(updatedPost);

        setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));
        setGeneratingId(null);
    };

    const handleContentChange = (post: Post, newContent: string) => {
        const updatedPost = { ...post, content: newContent };
        setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));
    };

    const handleSaveBlur = async (post: Post) => {
        await SupabaseService.savePost(post);
    };

    const formatForInput = (timestamp: number) => {
        const date = new Date(timestamp);
        const pad = (num: number) => num.toString().padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const handleTimeChange = async (post: Post, e: React.ChangeEvent<HTMLInputElement>) => {
        const newTime = new Date(e.target.value).getTime();
        if (isNaN(newTime)) return;

        const updatedPost = { ...post, scheduledTime: newTime };
        setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));
        await SupabaseService.savePost(updatedPost);
    };

    const handleExportCSV = () => {
        if (posts.length === 0) return;

        const headers = ["ID", "Platform", "Date", "Strategy", "Content", "Status"];
        const rows = posts.map(p => [
            p.id,
            p.platform,
            new Date(p.scheduledTime).toLocaleDateString(),
            p.strategy,
            `"${p.content.replace(/"/g, '""')}"`, // Escape quotes
            p.status
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${campaign?.name.replace(/\s+/g, '_')}_calendar.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter posts logic
    const filteredPosts = posts.filter(p => activePlatformFilter === 'ALL' || p.platform === activePlatformFilter);

    // Grouping logic for "All" view (grouped by groupId/Time)
    const groupedPosts = filteredPosts.reduce<Record<string, Post[]>>((acc, post) => {
        const key = post.groupId || post.id;
        if (!acc[key]) acc[key] = [];
        acc[key].push(post);
        return acc;
    }, {});

    const getPlatformIcon = (p: Platform) => {
        switch (p) {
            case Platform.LINKEDIN: return <Linkedin size={14} className="text-[#0077b5]" />;
            case Platform.TWITTER: return <Twitter size={14} className="text-black dark:text-white" />;
            case Platform.INSTAGRAM: return <Instagram size={14} className="text-[#E1306C]" />;
            default: return null;
        }
    };

    if (!campaign) {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center shadow-sm">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight mb-2">No Active Campaign</h3>
                <p className="text-muted-foreground mb-6 max-w-sm">Create a strategy in the Strategy Center to generate your content calendar.</p>
                <Link to="/strategy" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90">Go to Strategy Center</Link>
            </div>
        );
    }

    // Setup View (Duration Selection)
    if (showSetup) {
        return (
            <div className="max-w-3xl mx-auto space-y-6">
                <div className="flex items-center gap-2 mb-8">
                    <Link to="/strategy" className="text-muted-foreground hover:text-foreground">Strategy</Link>
                    <ChevronRight size={16} className="text-muted-foreground" />
                    <span className="font-semibold">Calendar Setup</span>
                </div>

                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                    <div className="flex flex-col space-y-1.5 p-6 border-b border-border bg-muted/20">
                        <h3 className="text-xl font-semibold leading-none tracking-tight flex items-center gap-2">
                            <Zap className="fill-amber-500 text-amber-500" size={20} />
                            Generate Your Schedule
                        </h3>
                        <p className="text-sm text-muted-foreground">Configure the duration for your <strong>{campaign.name}</strong> campaign.</p>
                    </div>

                    <div className="p-8 space-y-8">
                        <div>
                            <label className="text-sm font-medium mb-4 block">Select Duration</label>
                            <div className="grid grid-cols-3 gap-4">
                                {[7, 14, 30].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDuration(d)}
                                        className={`relative flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all hover:border-primary/50 ${duration === d
                                                ? 'border-primary bg-primary/5'
                                                : 'border-border bg-background'
                                            }`}
                                    >
                                        <span className="text-3xl font-bold mb-1">{d}</span>
                                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Days</span>
                                        {duration === d && (
                                            <div className="absolute top-3 right-3 text-primary">
                                                <div className="h-2 w-2 rounded-full bg-primary" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-lg bg-blue-500/10 text-blue-600 p-4 text-sm border border-blue-500/20 flex items-start gap-3">
                            <CalendarDays className="shrink-0 mt-0.5" size={18} />
                            <div>
                                <p className="font-medium">What happens next?</p>
                                <p className="opacity-90 mt-1">
                                    GrowthEngine will generate <strong>{Math.ceil(duration / 7) * 3} strategy beats</strong> across your connected platforms.
                                    It creates a mix of Pain-Point, Feature, and Build-in-Public posts.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleGenerateSchedule}
                            className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium h-11 px-8 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                        >
                            Generate {duration}-Day Calendar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-border pb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Content Calendar</h2>
                    <p className="text-muted-foreground mt-1">Schedule for <span className="font-medium text-foreground">{campaign.name}</span></p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={handleExportCSV} className={buttonClass}>
                        <Download size={16} className="mr-2" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <button
                    onClick={() => setActivePlatformFilter('ALL')}
                    className={`inline-flex items-center justify-center rounded-full text-xs font-medium px-4 py-1.5 border transition-colors ${activePlatformFilter === 'ALL'
                            ? 'bg-foreground text-background border-foreground'
                            : 'bg-background text-muted-foreground border-border hover:border-foreground/50'
                        }`}
                >
                    All Platforms
                </button>
                {[Platform.LINKEDIN, Platform.TWITTER, Platform.INSTAGRAM].map(p => (
                    <button
                        key={p}
                        onClick={() => setActivePlatformFilter(p)}
                        className={`inline-flex items-center justify-center rounded-full text-xs font-medium px-4 py-1.5 border transition-colors ${activePlatformFilter === p
                                ? 'bg-foreground text-background border-foreground'
                                : 'bg-background text-muted-foreground border-border hover:border-foreground/50'
                            }`}
                    >
                        {p}
                    </button>
                ))}
            </div>

            <div className="space-y-8">
                {(Object.entries(groupedPosts) as [string, Post[]][]).map(([groupId, groupPosts]) => {
                    const firstPost = groupPosts[0];
                    return (
                        <div key={groupId} className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                            {/* Header */}
                            <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-muted/40">
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-md border border-border bg-background shadow-sm">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase leading-none">
                                            {new Date(firstPost.scheduledTime).toLocaleString('default', { month: 'short' })}
                                        </span>
                                        <span className="text-xl font-bold leading-none mt-1">
                                            {new Date(firstPost.scheduledTime).getDate()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold flex items-center gap-2">
                                            {firstPost.strategy}
                                            <span className="text-[10px] font-normal text-muted-foreground border border-border px-1.5 py-0.5 rounded-full uppercase">Campaign</span>
                                        </h3>
                                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                                            <Clock size={12} /> {new Date(firstPost.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Posts Grid */}
                            <div className={`grid grid-cols-1 ${activePlatformFilter === 'ALL' ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} divide-y lg:divide-y-0 ${activePlatformFilter === 'ALL' ? 'lg:divide-x' : ''} divide-border`}>
                                {groupPosts.map((post) => (
                                    <div key={post.id} className="p-6 flex flex-col h-full hover:bg-muted/10 transition-colors group">
                                        <div className="flex justify-between items-center mb-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-6 w-6 rounded border border-border bg-background flex items-center justify-center shadow-sm">
                                                    {getPlatformIcon(post.platform)}
                                                </div>
                                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{post.platform}</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <div className="relative flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded hover:bg-secondary cursor-pointer transition-colors group/time">
                                                    <CalendarClock size={12} />
                                                    <span>
                                                        {new Date(post.scheduledTime).toLocaleString('default', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <input
                                                        type="datetime-local"
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                        value={formatForInput(post.scheduledTime)}
                                                        onChange={(e) => handleTimeChange(post, e)}
                                                    />
                                                    <div className="hidden group-hover/time:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-1.5 py-0.5 bg-popover text-popover-foreground text-[10px] rounded border shadow-sm whitespace-nowrap z-20 pointer-events-none">
                                                        Reschedule
                                                    </div>
                                                </div>

                                                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${post.status === PostStatus.SCHEDULED
                                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                        : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                                    }`}>
                                                    {post.status}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-4">
                                            {/* Text Content */}
                                            <div className="relative group/edit">
                                                <textarea
                                                    className="w-full h-32 p-3 rounded-md border border-input bg-transparent text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none placeholder:text-muted-foreground/50 transition-colors focus:bg-background"
                                                    placeholder="Content pending generation..."
                                                    value={post.content}
                                                    onChange={(e) => handleContentChange(post, e.target.value)}
                                                    onBlur={() => handleSaveBlur(post)}
                                                />
                                                <div className="absolute top-2 right-2 opacity-0 group-hover/edit:opacity-100 transition-opacity pointer-events-none">
                                                    <div className="bg-background/80 backdrop-blur-sm border border-border rounded px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                                        Edit
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Asset Preview */}
                                            <div className="aspect-[4/3] rounded-md border border-border bg-muted/30 overflow-hidden relative">
                                                {post.assetType === AssetType.IMAGE && (
                                                    <div className="w-full h-full flex items-center justify-center p-2">
                                                        <div className="scale-[0.45] origin-center shadow-lg">
                                                            <AssetGenerator
                                                                headline={campaign.analysis?.painPoints[0] || "Hook"}
                                                                subtext={campaign.analysis?.productTruth || "Value Prop"}
                                                                styleTemplate="modern"
                                                                brandColor={brandProfile?.colors.primary}
                                                                logoUrl={brandProfile?.logo || undefined}
                                                                onSave={() => { }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                                {post.assetType === AssetType.VIDEO && (
                                                    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-black/90 text-white">
                                                        <Video size={24} className="mb-2 opacity-70" />
                                                        <span className="text-xs text-center opacity-70">Video Asset</span>
                                                    </div>
                                                )}
                                                {post.assetType === AssetType.TEXT_ONLY && (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Type size={24} className="text-muted-foreground opacity-20" />
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => handleGenerateContent(post)}
                                                disabled={generatingId === post.id}
                                                className="w-full inline-flex items-center justify-center rounded-md text-xs font-medium h-9 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground shadow-sm transition-colors"
                                            >
                                                {generatingId === post.id ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <RefreshCw className="mr-2 h-3 w-3" />}
                                                {post.content ? "Regenerate" : "Generate Copy"}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ContentCalendar;
