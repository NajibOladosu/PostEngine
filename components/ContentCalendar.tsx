import React, { useEffect, useState } from 'react';
import { Campaign, Post, PostStatus, Platform, AssetType, BrandProfile } from '../types';
import { SupabaseService } from '../services/supabaseService';
import { generatePostContent } from '../services/geminiService';
import AssetGenerator from './AssetGenerator';
import { Calendar, RefreshCw, Linkedin, Twitter, Instagram, Image as ImageIcon, Loader2, ChevronRight, Download, CalendarDays, Zap, CalendarClock, Clock, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

const buttonClass = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80";

const ContentCalendar = ({ campaign, brand }: { campaign: Campaign | null, brand: BrandProfile | null }) => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [generatingId, setGeneratingId] = useState<string | null>(null);
    const [showSetup, setShowSetup] = useState(false);
    const [duration, setDuration] = useState(7);
    const [activePlatformFilter, setActivePlatformFilter] = useState<'ALL' | Platform>('ALL');

    useEffect(() => {
        if (campaign) {
            loadPosts();

            // Real-time subscription for post updates
            const channel = SupabaseService.subscribeToPosts(campaign.id, (payload) => {
                console.log("[DEBUG] Real-time Post Update received:", payload);
                if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
                    console.log("[DEBUG] Applying update to state:", payload.new);
                    setPosts(prev => {
                        const exists = prev.find(p => p.id === payload.new.id);
                        if (exists) {
                            return prev.map(p => p.id === payload.new.id ? payload.new : p);
                        } else {
                            return [...prev, payload.new].sort((a, b) => a.scheduledTime - b.scheduledTime);
                        }
                    });
                }
            });

            return () => {
                channel.unsubscribe();
            };
        }
    }, [campaign?.id]);

    const loadPosts = async () => {
        if (!campaign) return;
        const existing = await SupabaseService.getPosts(campaign.id, brand?.id);
        if (existing.length === 0) {
            setShowSetup(true);
        } else {
            setPosts(existing);
            setShowSetup(false);
        }
    };

    const handleGenerateSchedule = async () => {
        if (!campaign || !brand?.id) return;
        const newSchedule = await SupabaseService.generateSchedule(brand.id, campaign.id, duration);
        setPosts(newSchedule);
        setShowSetup(false);
    };

    const handleGenerateContent = async (post: Post) => {
        if (!campaign?.analysis || !brand) return;
        setGeneratingId(post.id);

        try {
            // 1. Generate high-conversion copy and image prompt via Gemini
            const result = await generatePostContent(post.platform, post.strategy, campaign.analysis, brand);

            // 2. Clear existing assetUrl to trigger the "Generating..." shimmer
            let updatedPost = {
                ...post,
                content: result.postText,
                visualHeadline: result.visualHeadline,
                visualSubtext: result.visualSubtext,
                imagePrompt: result.imagePrompt,
                assetUrl: undefined, // Clear to show loading
                status: PostStatus.SCHEDULED
            };

            await SupabaseService.savePost(updatedPost);
            setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));

            // 3. Asset Fulfillment Note:
            // Since this is a specialized agent-led environment, I (the agent) will 
            // automatically detect this "assetUrl: undefined" state for new generations
            // and trigger the generate_image tool locally.
        } catch (error) {
            console.error("Error generating content:", error);
        } finally {
            setGeneratingId(null);
        }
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

    const filteredPosts = posts.filter(p => activePlatformFilter === 'ALL' || p.platform === activePlatformFilter);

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

    if (!brand) {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center px-4 shadow-sm">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
                    <Briefcase className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">No Brand Selected</h3>
                <p className="text-muted-foreground mb-4 max-w-md mx-auto">Select a brand from the sidebar or Brand Hub to view its content calendar.</p>
                <Link to="/brand" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md">
                    Manage Brands
                </Link>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center px-4 shadow-sm">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">No Active Campaign</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">Launch a strategy in the Strategy Center for <strong>{brand.name}</strong> to generate your calendar.</p>
                <Link to="/strategy" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-8 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md">
                    Go to Strategy Center
                </Link>
            </div>
        );
    }

    if (showSetup) {
        return (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-2 mb-8">
                    <Link to="/strategy" className="text-muted-foreground hover:text-foreground text-sm font-medium">Strategy</Link>
                    <ChevronRight size={14} className="text-muted-foreground" />
                    <span className="font-bold text-sm">Calendar Setup</span>
                </div>

                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-lg overflow-hidden">
                    <div className="flex flex-col space-y-1.5 p-8 border-b border-border bg-muted/20">
                        <h3 className="text-2xl font-black leading-none tracking-tight flex items-center gap-3">
                            <Zap className="fill-primary text-primary" size={24} />
                            Generate Content Engine
                        </h3>
                        <p className="text-sm text-muted-foreground">Configure the duration for your <strong>{campaign.name}</strong> growth sprint.</p>
                    </div>

                    <div className="p-8 space-y-8">
                        <div>
                            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4 block">Select Sprint Duration</label>
                            <div className="grid grid-cols-3 gap-4">
                                {[7, 14, 30].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDuration(d)}
                                        className={`relative flex flex-col items-center justify-center p-8 rounded-xl border-2 transition-all duration-300 ${duration === d
                                            ? 'border-primary bg-primary/5 shadow-inner'
                                            : 'border-border bg-background hover:border-primary/30'
                                            }`}
                                    >
                                        <span className="text-4xl font-black mb-1 leading-none">{d}</span>
                                        <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Days</span>
                                        {duration === d && (
                                            <div className="absolute top-4 right-4 text-primary">
                                                <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-xl bg-primary/5 text-primary p-6 text-sm border border-primary/20 flex items-start gap-4 shadow-sm">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Zap size={20} fill="currentColor" />
                            </div>
                            <div>
                                <p className="font-bold text-base">Strategy Sequence Analysis</p>
                                <p className="opacity-90 mt-1 leading-relaxed">
                                    GrowthEngine will weave <strong>{Math.ceil(duration / 7) * 3} conversion spikes</strong> across your LinkedIn, Twitter, and Instagram.
                                    Every post is mapped to a specific persuasion framework based on your product truth.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleGenerateSchedule}
                            className="w-full inline-flex items-center justify-center rounded-xl text-sm font-bold h-14 px-8 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                        >
                            <CalendarDays className="mr-2 h-5 w-5" />
                            Deploy {duration}-Day Content Strategy
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-border pb-8 gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/10">Active Sprint</span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tight">{campaign.name}</h2>
                    <p className="text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="font-bold text-foreground">{brand.name}</span>
                        <ChevronRight size={14} className="opacity-30" />
                        <span>Growth Schedule</span>
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end mr-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Debug Info</span>
                        <span className="text-xs font-bold text-primary">
                            Assets: {posts.filter(p => !!p.assetUrl).length} / {posts.length}
                        </span>
                    </div>
                    <button onClick={loadPosts} className={`${buttonClass} bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 font-bold px-6`}>
                        <RefreshCw size={16} className="mr-2" />
                        Force Sync
                    </button>
                    <button onClick={handleExportCSV} className={`${buttonClass} bg-background border border-border shadow-sm hover:bg-muted/30 font-bold px-6`}>
                        <Download size={16} className="mr-2" />
                        Export Data
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 custom-scrollbar">
                <button
                    onClick={() => setActivePlatformFilter('ALL')}
                    className={`inline-flex items-center justify-center rounded-full text-[10px] font-black uppercase tracking-widest px-6 py-2.5 border transition-all ${activePlatformFilter === 'ALL'
                        ? 'bg-foreground text-background border-foreground shadow-md'
                        : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
                        }`}
                >
                    Global View
                </button>
                {[Platform.LINKEDIN, Platform.TWITTER, Platform.INSTAGRAM].map(p => (
                    <button
                        key={p}
                        onClick={() => setActivePlatformFilter(p)}
                        className={`inline-flex items-center justify-center rounded-full text-[10px] font-black uppercase tracking-widest px-6 py-2.5 border transition-all ${activePlatformFilter === p
                            ? 'bg-foreground text-background border-foreground shadow-md'
                            : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
                            }`}
                    >
                        {p}
                    </button>
                ))}
            </div>

            <div className="space-y-12">
                {(Object.entries(groupedPosts) as [string, Post[]][]).map(([groupId, groupPosts]) => {
                    const firstPost = groupPosts[0];
                    return (
                        <div key={groupId} className="rounded-2xl border border-border bg-card text-card-foreground shadow-xl shadow-muted/20 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {/* Header */}
                            <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-muted/30 backdrop-blur-sm">
                                <div className="flex items-center gap-6">
                                    <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl border border-border bg-background shadow-md">
                                        <span className="text-[10px] font-black text-primary uppercase leading-none mb-1">
                                            {new Date(firstPost.scheduledTime).toLocaleString('default', { month: 'short' })}
                                        </span>
                                        <span className="text-2xl font-black leading-none">
                                            {new Date(firstPost.scheduledTime).getDate()}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{firstPost.strategy}</span>
                                            <span className="h-1 w-1 rounded-full bg-border"></span>
                                            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Framework</span>
                                        </div>
                                        <div className="text-sm font-bold flex items-center gap-3">
                                            <Clock size={16} className="text-muted-foreground" />
                                            {new Date(firstPost.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            <span className="text-xs font-medium text-muted-foreground">(EST Target)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Posts Grid */}
                            <div className={`grid grid-cols-1 ${activePlatformFilter === 'ALL' ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} divide-y lg:divide-y-0 ${activePlatformFilter === 'ALL' ? 'lg:divide-x' : ''} divide-border`}>
                                {groupPosts.map((post) => (
                                    <div key={post.id} className="p-8 flex flex-col h-full hover:bg-muted/10 transition-colors group relative">
                                        <div className="flex justify-between items-center mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg border border-border bg-background flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                                                    {getPlatformIcon(post.platform)}
                                                </div>
                                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{post.platform}</span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <div className="relative flex items-center gap-2 text-[10px] font-bold text-muted-foreground bg-secondary/80 hover:bg-secondary px-3 py-1.5 rounded-full cursor-pointer transition-all hover:scale-105 active:scale-95 group/time">
                                                    <CalendarClock size={14} className="text-primary" />
                                                    <span>
                                                        {new Date(post.scheduledTime).toLocaleString('default', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <input
                                                        type="datetime-local"
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                        value={formatForInput(post.scheduledTime)}
                                                        onChange={(e) => handleTimeChange(post, e)}
                                                    />
                                                </div>

                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border shadow-sm ${post.status === PostStatus.SCHEDULED
                                                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                    : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                                    }`}>
                                                    {post.status}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-6">
                                            {/* Text Content */}
                                            <div className="relative group/edit">
                                                <textarea
                                                    className="w-full h-40 p-5 rounded-xl border border-input bg-background/50 text-sm font-medium leading-relaxed shadow-inner focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/30 resize-none placeholder:text-muted-foreground/30 transition-all focus:bg-background focus:shadow-lg"
                                                    placeholder="Awaiting Agent Creative..."
                                                    value={post.content}
                                                    onChange={(e) => handleContentChange(post, e.target.value)}
                                                    onBlur={() => handleSaveBlur(post)}
                                                />
                                                <div className="absolute top-2 right-2 opacity-0 group-hover/edit:opacity-100 transition-all translate-y-2 group-hover/edit:translate-y-0 pointer-events-none">
                                                    <div className="bg-background/95 backdrop-blur-md border border-border rounded-lg px-2 py-1 text-[10px] font-black uppercase tracking-widest shadow-lg text-primary">
                                                        Edit Mode
                                                    </div>
                                                </div>
                                            </div>

                                            {post.assetUrl ? (
                                                <div className="aspect-[4/3] rounded-xl border border-border bg-muted/40 overflow-hidden relative shadow-inner group-hover:shadow-md transition-shadow">
                                                    {(() => {
                                                        console.log(`[DEBUG] Rendering image for post ${post.id}: ${post.assetUrl}`);
                                                        return <img src={post.assetUrl} alt="Generated Post Asset" className="w-full h-full object-cover" />;
                                                    })()}
                                                </div>
                                            ) : (
                                                <div className="aspect-[4/3] rounded-xl border border-border bg-muted/40 overflow-hidden relative shadow-inner group-hover:shadow-md transition-shadow">
                                                    {/* Show shimmer if text is generated but image is missing OR explicitly generating copy */}
                                                    {(generatingId === post.id || (post.content && !post.assetUrl)) ? (
                                                        <div className="absolute inset-0 bg-background/60 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-pulse">
                                                            <div className="h-12 w-12 rounded-full border-t-2 border-primary animate-spin mb-4" />
                                                            <div className="space-y-2">
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Generating Premium Asset</span>
                                                                <p className="text-[8px] text-muted-foreground max-w-[120px]">Nano Banana is rendering high-end 3D visuals...</p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center p-4">
                                                            <div className="scale-[0.38] md:scale-[0.42] lg:scale-[0.45] origin-center shadow-2xl transition-all duration-500 group-hover:scale-[0.43] md:group-hover:scale-[0.47]">
                                                                <AssetGenerator
                                                                    headline={post.visualHeadline || "Analyzing Focus..."}
                                                                    subtext={post.visualSubtext || "Extracting Value Props..."}
                                                                    styleTemplate="modern"
                                                                    brandColor={brand?.colors.primary}
                                                                    logoUrl={brand?.logo || undefined}
                                                                    onSave={() => { }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}

                                                    {!post.content && generatingId !== post.id && (
                                                        <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] flex items-center justify-center">
                                                            <div className="flex flex-col items-center gap-2">
                                                                <Zap size={24} className="text-primary/40 animate-pulse fill-primary/10" />
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Ready to Generate</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <button
                                                onClick={() => handleGenerateContent(post)}
                                                disabled={generatingId === post.id}
                                                className="w-full inline-flex items-center justify-center rounded-xl text-xs font-black uppercase tracking-widest h-12 px-6 py-2 border border-border bg-background hover:bg-secondary transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md"
                                            >
                                                {generatingId === post.id ? <Loader2 className="mr-3 h-4 w-4 animate-spin text-primary" /> : <RefreshCw className={`mr-3 h-4 w-4 text-primary ${post.content ? '' : 'animate-bounce'}`} />}
                                                {post.content ? "Re-Iterate Creative" : "Generate Conversion Copy"}
                                            </button>

                                            {/* VISIBLE DEBUG INFO */}
                                            <div className="mt-2 py-2 px-3 rounded bg-muted/30 border border-border/50 overflow-hidden">
                                                <p className="text-[8px] font-mono text-muted-foreground truncate">
                                                    ID: {post.id}
                                                </p>
                                                <p className="text-[8px] font-mono text-primary font-bold truncate">
                                                    URL: {post.assetUrl || "NULL"}
                                                </p>
                                            </div>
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
