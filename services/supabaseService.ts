import { supabase } from './supabaseClient';
import { Campaign, Post, BrandProfile, Platform, PostStatus, StrategyType, AssetType } from "../types";

export const SupabaseService = {
    // Brand Profile Methods
    getBrandProfile: async (): Promise<BrandProfile | null> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // No profile found, handle_new_user should eventually create one
                return null;
            }
            console.error('Error fetching profile:', error);
            return null;
        }

        return {
            name: data.name || "",
            url: data.url || "",
            description: data.description || "",
            targetAudience: data.target_audience || "",
            toneOfVoice: data.tone_of_voice || "",
            logo: data.logo,
            colors: data.colors,
            assets: data.assets,
            socialHandles: data.social_handles,
            connections: data.connections
        };
    },

    saveBrandProfile: async (profile: BrandProfile): Promise<BrandProfile> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const payload = {
            id: user.id,
            name: profile.name,
            url: profile.url,
            description: profile.description,
            target_audience: profile.targetAudience,
            tone_of_voice: profile.toneOfVoice,
            logo: profile.logo,
            colors: profile.colors,
            assets: profile.assets,
            social_handles: profile.socialHandles,
            connections: profile.connections,
            updated_at: new Date().toISOString()
        };

        const { error } = await supabase
            .from('profiles')
            .upsert(payload);

        if (error) throw error;
        return profile;
    },

    // Campaign Methods
    createCampaign: async (campaign: Campaign): Promise<Campaign> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { error } = await supabase
            .from('campaigns')
            .insert({
                id: campaign.id || undefined,
                user_id: user.id,
                name: campaign.name,
                analysis: campaign.analysis,
            });

        if (error) throw error;
        return campaign;
    },

    getCampaigns: async (): Promise<Campaign[]> => {
        const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching campaigns:', error);
            return [];
        }

        return data.map(item => ({
            id: item.id,
            name: item.name,
            analysis: item.analysis,
            createdAt: new Date(item.created_at).getTime()
        }));
    },

    // Post Methods
    savePost: async (post: Post): Promise<Post> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const payload = {
            id: post.id || undefined,
            user_id: user.id,
            campaign_id: post.campaignId,
            platform: post.platform,
            content: post.content,
            asset_type: post.assetType,
            asset_url: post.assetUrl,
            scheduled_time: post.scheduledTime,
            status: post.status,
            strategy: post.strategy,
            group_id: post.groupId,
            metrics: post.metrics,
            visual_headline: post.visualHeadline,
            visual_subtext: post.visualSubtext
        };

        const { error } = await supabase
            .from('posts')
            .upsert(payload);

        if (error) throw error;
        return post;
    },

    getPosts: async (campaignId?: string): Promise<Post[]> => {
        let query = supabase.from('posts').select('*');

        if (campaignId) {
            query = query.eq('campaign_id', campaignId);
        }

        const { data, error } = await query.order('scheduled_time', { ascending: true });

        if (error) {
            console.error('Error fetching posts:', error);
            return [];
        }

        return data.map(item => ({
            id: item.id,
            campaignId: item.campaign_id,
            platform: item.platform as Platform,
            content: item.content || "",
            assetType: item.asset_type as AssetType,
            assetUrl: item.asset_url,
            scheduledTime: item.scheduled_time,
            status: item.status as PostStatus,
            strategy: item.strategy as StrategyType,
            groupId: item.group_id,
            metrics: item.metrics,
            visualHeadline: item.visual_headline,
            visualSubtext: item.visual_subtext
        }));
    },

    // Smart Schedule Generator: Creates posts based on duration and saves them to DB
    generateSchedule: async (campaignId: string, days: number = 7): Promise<Post[]> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const now = Date.now();
        const dayMs = 86400000;
        const newPosts: any[] = [];

        // Fetch profile for connections
        const { data: profile } = await supabase
            .from('profiles')
            .select('connections')
            .eq('id', user.id)
            .single();

        const connections = profile?.connections || { linkedin: true, twitter: true, instagram: true };

        const weeklyPlan = [
            { dayOffset: 1, strategy: StrategyType.PAIN_POINT, assetType: AssetType.IMAGE },
            { dayOffset: 3, strategy: StrategyType.FEATURE_SPOTLIGHT, assetType: AssetType.VIDEO },
            { dayOffset: 5, strategy: StrategyType.BUILD_IN_PUBLIC, assetType: AssetType.TEXT_ONLY }
        ];

        const weeks = Math.ceil(days / 7);

        for (let w = 0; w < weeks; w++) {
            const weekStartMs = w * 7 * dayMs;

            weeklyPlan.forEach((plan) => {
                if ((w * 7) + plan.dayOffset > days) return;

                const groupId = Math.random().toString(36).substr(2, 9);
                const baseTime = now + weekStartMs + (dayMs * plan.dayOffset);

                if (connections.linkedin) {
                    newPosts.push({
                        user_id: user.id,
                        campaign_id: campaignId,
                        platform: Platform.LINKEDIN,
                        content: "",
                        asset_type: AssetType.IMAGE,
                        scheduled_time: baseTime + (9 * 3600000),
                        status: PostStatus.DRAFT,
                        strategy: plan.strategy,
                        group_id: groupId
                    });
                }

                if (connections.twitter) {
                    newPosts.push({
                        user_id: user.id,
                        campaign_id: campaignId,
                        platform: Platform.TWITTER,
                        content: "",
                        asset_type: AssetType.IMAGE,
                        scheduled_time: baseTime + (12 * 3600000),
                        status: PostStatus.DRAFT,
                        strategy: plan.strategy,
                        group_id: groupId
                    });
                }

                if (connections.instagram) {
                    newPosts.push({
                        user_id: user.id,
                        campaign_id: campaignId,
                        platform: Platform.INSTAGRAM,
                        content: "",
                        asset_type: AssetType.IMAGE,
                        scheduled_time: baseTime + (17 * 3600000),
                        status: PostStatus.DRAFT,
                        strategy: plan.strategy,
                        group_id: groupId
                    });
                }
            });
        }

        const { data, error } = await supabase
            .from('posts')
            .insert(newPosts)
            .select();

        if (error) throw error;

        return data.map(item => ({
            id: item.id,
            campaignId: item.campaign_id,
            platform: item.platform as Platform,
            content: item.content || "",
            assetType: item.asset_type as AssetType,
            assetUrl: item.asset_url,
            scheduledTime: item.scheduled_time,
            status: item.status as PostStatus,
            strategy: item.strategy as StrategyType,
            groupId: item.group_id,
            metrics: item.metrics
        }));
    }
};
