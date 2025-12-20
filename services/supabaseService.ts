import { supabase } from './supabaseClient';
import { Campaign, Post, BrandProfile, Platform, PostStatus, StrategyType, AssetType } from "../types";

export const SupabaseService = {
    // Brand Methods
    getBrands: async (): Promise<BrandProfile[]> => {
        // Fetch lean version by default to avoid heavy asset payloads
        const { data, error } = await supabase
            .from('brands')
            .select('id, name, url, logo, description, target_audience, tone_of_voice, social_handles, connections')
            .order('name', { ascending: true });

        if (error) {
            console.error('Error fetching brands:', error);
            return [];
        }

        return data.map(item => ({
            id: item.id,
            name: item.name || "",
            url: item.url || "",
            description: item.description || "",
            targetAudience: item.target_audience || "",
            toneOfVoice: item.tone_of_voice || "",
            logo: item.logo,
            colors: { primary: '#0f172a', secondary: '#f8fafc' }, // Default for lean
            assets: { screenshots: [], videoIds: [] }, // Empty for lean
            socialHandles: item.social_handles,
            connections: item.connections
        }));
    },

    getBrand: async (id: string): Promise<BrandProfile | null> => {
        const { data, error } = await supabase
            .from('brands')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching brand:', error);
            return null;
        }

        return {
            id: data.id,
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

    saveBrand: async (brand: BrandProfile): Promise<BrandProfile> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const payload = {
            id: brand.id || undefined,
            user_id: user.id,
            name: brand.name,
            url: brand.url,
            description: brand.description,
            target_audience: brand.targetAudience,
            tone_of_voice: brand.toneOfVoice,
            logo: brand.logo,
            colors: brand.colors,
            assets: brand.assets,
            social_handles: brand.socialHandles,
            connections: brand.connections,
            updated_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('brands')
            .upsert(payload)
            .select()
            .single();

        if (error) throw error;

        return {
            id: data.id,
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

    // Campaign Methods
    createCampaign: async (campaign: Campaign): Promise<Campaign> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { error } = await supabase
            .from('campaigns')
            .insert({
                id: campaign.id || undefined,
                user_id: user.id,
                brand_id: campaign.brandId,
                name: campaign.name,
                analysis: campaign.analysis,
            });

        if (error) throw error;
        return campaign;
    },

    getCampaigns: async (brandId?: string): Promise<Campaign[]> => {
        let query = supabase.from('campaigns').select('*');

        if (brandId) {
            query = query.eq('brand_id', brandId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching campaigns:', error);
            return [];
        }

        return data.map(item => ({
            id: item.id,
            brandId: item.brand_id,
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
            brand_id: post.brandId,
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
            visual_subtext: post.visualSubtext,
            image_prompt: post.imagePrompt
        };

        const { error } = await supabase
            .from('posts')
            .upsert(payload);

        if (error) throw error;
        return post;
    },

    getPosts: async (campaignId?: string, brandId?: string): Promise<Post[]> => {
        let query = supabase.from('posts').select('*');

        if (campaignId) {
            query = query.eq('campaign_id', campaignId);
        }
        if (brandId) {
            query = query.eq('brand_id', brandId);
        }

        const { data, error } = await query.order('scheduled_time', { ascending: true });

        if (error) {
            console.error('Error fetching posts:', error);
            return [];
        }

        return data.map(item => ({
            id: item.id,
            brandId: item.brand_id,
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
            visualSubtext: item.visual_subtext,
            imagePrompt: item.image_prompt
        }));
    },

    subscribeToPosts: (campaignId: string, callback: (payload: any) => void) => {
        return supabase
            .channel(`posts-campaign-${campaignId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'posts',
                filter: `campaign_id=eq.${campaignId}`
            }, (payload) => {
                const newData = payload.new as any;
                // Map database fields to TypeScript fields
                const mappedPayload = {
                    ...payload,
                    new: newData ? {
                        id: newData.id,
                        brandId: newData.brand_id,
                        campaignId: newData.campaign_id,
                        platform: newData.platform,
                        content: newData.content || "",
                        assetType: newData.asset_type,
                        assetUrl: newData.asset_url,
                        scheduledTime: newData.scheduled_time,
                        status: newData.status,
                        strategy: newData.strategy,
                        groupId: newData.group_id,
                        metrics: newData.metrics,
                        visualHeadline: newData.visual_headline,
                        visualSubtext: newData.visual_subtext,
                        imagePrompt: newData.image_prompt
                    } : null
                };
                callback(mappedPayload);
            })
            .subscribe();
    },

    // Smart Schedule Generator: Creates posts based on duration and saves them to DB
    generateSchedule: async (brandId: string, campaignId: string, days: number = 7): Promise<Post[]> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const now = Date.now();
        const dayMs = 86400000;
        const newPosts: any[] = [];

        // Fetch brand for connections
        const { data: brand } = await supabase
            .from('brands')
            .select('connections')
            .eq('id', brandId)
            .single();

        const connections = brand?.connections || { linkedin: true, twitter: true, instagram: true };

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
                        brand_id: brandId,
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
                        brand_id: brandId,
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
                        brand_id: brandId,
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
            brandId: item.brand_id,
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
    // Asset Methods
    uploadPostAsset: async (postId: string, blob: Blob): Promise<string> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const fileName = `${user.id}/${postId}-${Date.now()}.png`;
        const { error } = await supabase.storage
            .from('post-assets')
            .upload(fileName, blob, {
                contentType: 'image/png',
                upsert: true
            });

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
            .from('post-assets')
            .getPublicUrl(fileName);

        return publicUrl;
    }
};
