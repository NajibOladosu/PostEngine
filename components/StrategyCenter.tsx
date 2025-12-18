import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, Target, Zap, TrendingUp, CheckCircle, AlertCircle, ArrowRight, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SaaSInfo, AnalysisResult, Campaign, BrandProfile } from '../types';
import { analyzeScreenshots } from '../services/geminiService';
import { SupabaseService } from '../services/supabaseService';

// UI Constants
const buttonClass = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 py-2 w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-md";

interface StrategyCenterProps {
    onCampaignCreated: (campaign: Campaign) => void;
}

const StrategyCenter: React.FC<StrategyCenterProps> = ({ onCampaignCreated }) => {
    const [profile, setProfile] = useState<BrandProfile | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const p = await SupabaseService.getBrandProfile();
        setProfile(p);
    };

    const handleAnalyze = async () => {
        if (!profile) return;
        if (profile.assets.screenshots.length === 0) return alert("Please go to Brand Hub and upload at least one screenshot for analysis.");

        setIsAnalyzing(true);

        const info: SaaSInfo = {
            url: profile.url,
            description: profile.description,
            targetAudience: profile.targetAudience,
            screenshots: profile.assets.screenshots
        };

        const result = await analyzeScreenshots(info);
        setAnalysis(result);
        setIsAnalyzing(false);

        // Save Campaign Draft
        const newCampaign: Campaign = {
            id: crypto.randomUUID(), // Use UUID for Supabase compatibility if needed, or let DB handle it
            name: `${profile.name} Growth Campaign`,
            analysis: result,
            createdAt: Date.now()
        };

        await SupabaseService.createCampaign(newCampaign);
        onCampaignCreated(newCampaign);
    };

    if (!profile) {
        return (
            <div className="flex flex-col items-center justify-center h-[500px] rounded-xl border border-border bg-card text-card-foreground text-center px-4 shadow-sm">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-6">
                    <Target className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">Setup Your Brand First</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">To generate a high-conversion strategy, we need to understand your business. Head over to the Brand Hub to input your details.</p>
                <Link to="/brand" className={buttonClass.replace('w-full', 'w-auto')}>
                    Go to Brand Hub <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Strategy Center</h2>
                <p className="text-muted-foreground mt-1">AI-powered campaign generation based on your product reality.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm flex flex-col h-full">
                    <div className="flex flex-col space-y-1.5 p-6">
                        <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                            <Target size={16} /> Campaign Configuration
                        </h3>
                        <p className="text-sm text-muted-foreground">Select the source material for the AI agent.</p>
                    </div>

                    <div className="p-6 pt-0 space-y-6 flex-1">
                        <div className="rounded-lg border border-border bg-secondary/20 p-4">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded border border-border bg-background flex items-center justify-center overflow-hidden">
                                    {profile.logo ? <img src={profile.logo} className="h-full w-full object-contain" /> : <div className="h-full w-full bg-muted" />}
                                </div>
                                <div>
                                    <span className="font-semibold block">{profile.name}</span>
                                    <span className="text-xs text-muted-foreground">{profile.url}</span>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded border border-border bg-background px-3 py-2">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Assets</span>
                                    <div className="text-sm font-medium">{profile.assets.screenshots.length} Screenshots</div>
                                </div>
                                <div className="rounded border border-border bg-background px-3 py-2">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Tone</span>
                                    <div className="text-sm font-medium truncate">{profile.toneOfVoice || "Default"}</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 text-amber-600 border border-amber-500/20">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <p className="text-sm">
                                Gemini Vision will analyze your UI screenshots to find the "Product Truth"—the feature that proves your value proposition.
                            </p>
                        </div>
                    </div>

                    <div className="p-6 pt-0 mt-auto">
                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || profile.assets.screenshots.length === 0}
                            className={buttonClass}
                        >
                            {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            {isAnalyzing ? "Analyzing Product Assets..." : "Generate Strategy"}
                        </button>
                    </div>
                </div>

                {/* Results Section */}
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm min-h-[500px] flex flex-col">
                    <div className="flex flex-col space-y-1.5 p-6">
                        <h3 className="font-semibold leading-none tracking-tight flex items-center gap-2">
                            <Zap size={16} /> Strategic Output
                        </h3>
                    </div>

                    <div className="p-6 pt-0 flex-1">
                        {!analysis && !isAnalyzing && (
                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
                                <Sparkles size={48} className="mb-4 opacity-20" />
                                <p className="font-medium">Waiting for analysis...</p>
                            </div>
                        )}

                        {isAnalyzing && (
                            <div className="h-full flex flex-col items-center justify-center text-primary">
                                <Loader2 size={48} className="animate-spin mb-6 text-primary" />
                                <p className="font-medium text-foreground">Analyzing User Interface</p>
                                <p className="text-sm text-muted-foreground mt-2">Extracting conversion triggers & value props</p>
                            </div>
                        )}

                        {analysis && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {/* Hero Card */}
                                <div className="relative overflow-hidden rounded-lg bg-primary p-6 text-primary-foreground">
                                    <div className="relative z-10">
                                        <h3 className="text-xs font-bold uppercase tracking-wider opacity-70 mb-2">Core Product Truth</h3>
                                        <p className="text-lg font-medium leading-relaxed">{analysis.productTruth}</p>
                                    </div>
                                    <Sparkles className="absolute -right-4 -bottom-4 h-24 w-24 opacity-10" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                                        <TrendingUp size={16} /> Marketing Angles
                                    </h3>
                                    <div className="space-y-2">
                                        {analysis.angles.map((angle, i) => (
                                            <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors">
                                                <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                                                <span className="text-sm text-foreground">{angle}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Pain Points</h3>
                                        <ul className="space-y-2">
                                            {analysis.painPoints.map((p, i) => (
                                                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                                    <span className="block h-1.5 w-1.5 rounded-full bg-destructive mt-1.5 shrink-0"></span>
                                                    {p}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Benefits</h3>
                                        <ul className="space-y-2">
                                            {analysis.benefits.map((b, i) => (
                                                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                                    <span className="block h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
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