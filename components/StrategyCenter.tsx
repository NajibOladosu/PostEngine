import React, { useState } from 'react';
import { Loader2, Sparkles, Target, Zap, TrendingUp, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { SaaSInfo, AnalysisResult, Campaign, BrandProfile } from '../types';
import { analyzeScreenshots } from '../services/geminiService';
import { SupabaseService } from '../services/supabaseService';

// UI Constants
const buttonClass = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 py-2 w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-md";

interface StrategyCenterProps {
    onCampaignCreated: (campaign: Campaign) => void;
    brand: BrandProfile | null;
}

const StrategyCenter: React.FC<StrategyCenterProps> = ({ onCampaignCreated, brand }) => {
    const navigate = useNavigate();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    const handleAnalyze = async () => {
        if (!brand?.id) return;
        if (brand.assets.screenshots.length === 0) return alert("Please go to Brand Hub and upload at least one screenshot for analysis.");

        setIsAnalyzing(true);

        const info: SaaSInfo = {
            url: brand.url,
            description: brand.description,
            targetAudience: brand.targetAudience,
            screenshots: brand.assets.screenshots
        };

        try {
            const result = await analyzeScreenshots(info);
            setAnalysis(result);

            // Save Campaign
            const newCampaign: Campaign = {
                id: crypto.randomUUID(),
                brandId: brand.id,
                name: `${brand.name} Growth Campaign`,
                analysis: result,
                createdAt: Date.now()
            };

            await SupabaseService.createCampaign(newCampaign);
            onCampaignCreated(newCampaign);
            navigate('/calendar');
        } catch (err: any) {
            console.error('Analysis error:', err);
            alert('Failed to analyze: ' + err.message);
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (!brand) {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center px-4 shadow-sm">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
                    <Target className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">Select Your Brand First</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">To generate a high-conversion strategy, we need to know which brand this campaign is for. Select a brand from the sidebar or Brand Hub.</p>
                <Link to="/brand" className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md">
                    Go to Brand Hub <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Strategy Center</h2>
                <p className="text-muted-foreground mt-1">AI-powered campaign generation for <span className="font-semibold text-foreground">{brand.name}</span>.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm flex flex-col h-full overflow-hidden">
                    <div className="flex flex-col space-y-1.5 p-6 bg-muted/20 border-b border-border">
                        <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                            <Target size={16} className="text-primary" /> Strategy Source Data
                        </h3>
                        <p className="text-sm text-muted-foreground">The context used to build your campaign.</p>
                    </div>

                    <div className="p-6 space-y-6 flex-1">
                        <div className="rounded-lg border border-border bg-secondary/20 p-4">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded border border-border bg-background flex items-center justify-center overflow-hidden shadow-sm">
                                    {brand.logo ? <img src={brand.logo} className="h-full w-full object-contain p-1" /> : <div className="h-full w-full bg-muted" />}
                                </div>
                                <div>
                                    <span className="font-semibold block">{brand.name}</span>
                                    <span className="text-xs text-muted-foreground truncate block max-w-[200px]">{brand.url}</span>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded border border-border bg-background px-3 py-2 shadow-sm">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Assets</span>
                                    <div className="text-sm font-bold text-primary">{brand.assets.screenshots.length} Screenshots</div>
                                </div>
                                <div className="rounded border border-border bg-background px-3 py-2 shadow-sm">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Tone</span>
                                    <div className="text-sm font-bold text-primary truncate">{brand.toneOfVoice || "Default"}</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 text-primary border border-primary/20">
                            <Sparkles size={18} className="shrink-0 mt-0.5 fill-primary/20" />
                            <p className="text-sm font-medium">
                                GrowthEngine's Agent will analyze your UI to find proof-points that convert skeptical users into loyal customers.
                            </p>
                        </div>
                    </div>

                    <div className="p-6 pt-0 mt-auto">
                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || brand.assets.screenshots.length === 0}
                            className={buttonClass}
                        >
                            {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            {isAnalyzing ? "Analyzing Growth Vectors..." : "Generate New Strategy"}
                        </button>
                    </div>
                </div>

                {/* Results Section */}
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm min-h-[500px] flex flex-col overflow-hidden">
                    <div className="flex flex-col space-y-1.5 p-6 bg-muted/20 border-b border-border">
                        <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2 text-primary">
                            <Zap size={16} fill="currentColor" /> Conversion Strategy
                        </h3>
                    </div>

                    <div className="p-6 flex-1">
                        {!analysis && !isAnalyzing && (
                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-lg bg-muted/5">
                                <Sparkles size={48} className="mb-4 opacity-10 animate-pulse text-primary" />
                                <p className="font-bold uppercase tracking-widest text-[10px]">Awaiting Agent Insight</p>
                            </div>
                        )}

                        {isAnalyzing && (
                            <div className="h-full flex flex-col items-center justify-center text-primary">
                                <Loader2 size={48} className="animate-spin mb-6 text-primary" />
                                <p className="font-bold uppercase tracking-widest text-[10px] text-foreground">Processing Vision Data</p>
                                <p className="text-sm text-muted-foreground mt-2 italic animate-pulse text-center max-w-[250px]">Gemini is scanning your product features and pain points...</p>
                            </div>
                        )}

                        {analysis && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                {/* Hero Card */}
                                <div className="relative overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/20">
                                    <div className="relative z-10">
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-3">Core Conversion Hook</h3>
                                        <p className="text-base font-semibold leading-relaxed">{analysis.productTruth}</p>
                                    </div>
                                    <Sparkles className="absolute -right-6 -bottom-6 h-32 w-32 opacity-15" />
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                        <TrendingUp size={14} className="text-primary" /> Strategic Angles
                                    </h3>
                                    <div className="space-y-2">
                                        {analysis.angles.map((angle, i) => (
                                            <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-border bg-secondary/20 hover:bg-secondary/40 transition-all group cursor-default">
                                                <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                                                    <CheckCircle size={12} className="text-emerald-500" />
                                                </div>
                                                <span className="text-sm font-medium text-foreground/90">{angle}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6 pt-2 border-t border-border mt-6">
                                    <div className="space-y-4">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-destructive">Pain Points</h3>
                                        <ul className="space-y-3">
                                            {analysis.painPoints.map((p, i) => (
                                                <li key={i} className="text-xs font-semibold text-muted-foreground flex items-start gap-2 leading-relaxed">
                                                    <span className="block h-1.5 w-1.5 rounded-full bg-destructive mt-1.5 shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></span>
                                                    {p}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Core Benefits</h3>
                                        <ul className="space-y-3">
                                            {analysis.benefits.map((b, i) => (
                                                <li key={i} className="text-xs font-semibold text-muted-foreground flex items-start gap-2 leading-relaxed">
                                                    <span className="block h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                                                    {b}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StrategyCenter;