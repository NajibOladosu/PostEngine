
import { Campaign, Post, PostStatus, StrategyType, Platform, AssetType, DriveVideo, BrandProfile } from "../types";

// In-memory store
let campaigns: Campaign[] = [];
let posts: Post[] = [];
let brandProfile: BrandProfile | null = {
  name: "Acme SaaS",
  url: "https://acme.inc",
  description: "A revolutionary tool for productivity.",
  targetAudience: "Product Managers",
  toneOfVoice: "Professional",
  logo: null,
  colors: { primary: "#2563eb", secondary: "#f1f5f9" },
  assets: { screenshots: [], videoIds: [] },
  socialHandles: { linkedin: "", twitter: "", instagram: "" },
  connections: { linkedin: true, twitter: true, instagram: false } // Default connections
};

export const MockStore = {
  // Brand Profile Methods
  getBrandProfile: async (): Promise<BrandProfile | null> => {
    return brandProfile;
  },

  saveBrandProfile: async (profile: BrandProfile): Promise<BrandProfile> => {
    brandProfile = profile;
    return brandProfile;
  },

  // Campaign Methods
  createCampaign: async (campaign: Campaign): Promise<Campaign> => {
    campaigns.push(campaign);
    return campaign;
  },

  getCampaigns: async (): Promise<Campaign[]> => {
    return [...campaigns];
  },

  // Post Methods
  savePost: async (post: Post): Promise<Post> => {
    const existingIndex = posts.findIndex(p => p.id === post.id);
    if (existingIndex >= 0) {
      posts[existingIndex] = post;
    } else {
      posts.push(post);
    }
    return post;
  },

  getPosts: async (campaignId?: string): Promise<Post[]> => {
    if (campaignId) {
      return posts.filter(p => p.campaignId === campaignId);
    }
    return [...posts];
  },

  // Google Drive Simulation
  listDriveVideos: async (folderId: string): Promise<DriveVideo[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
      { id: '12345', name: 'Demo_Walkthrough_v1.mp4', thumbnailLink: 'https://picsum.photos/300/200?random=1' },
      { id: '67890', name: 'Feature_DeepDive_Analytics.mp4', thumbnailLink: 'https://picsum.photos/300/200?random=2' },
      { id: '54321', name: 'CEO_Update_Oct.mp4', thumbnailLink: 'https://picsum.photos/300/200?random=3' },
    ];
  },

  // Smart Schedule Generator: Creates posts based on duration
  generateSchedule: (campaignId: string, days: number = 7): Post[] => {
    const now = Date.now();
    const dayMs = 86400000;
    const newPosts: Post[] = [];
    
    // Check connections (default to all true if brandProfile is null for robustness)
    const connections = brandProfile?.connections || { linkedin: true, twitter: true, instagram: true };

    // Define 3 "Beats" for the week
    const weeklyPlan = [
      { dayOffset: 1, strategy: StrategyType.PAIN_POINT, assetType: AssetType.IMAGE },
      { dayOffset: 3, strategy: StrategyType.FEATURE_SPOTLIGHT, assetType: AssetType.VIDEO },
      { dayOffset: 5, strategy: StrategyType.BUILD_IN_PUBLIC, assetType: AssetType.TEXT_ONLY }
    ];

    const weeks = Math.ceil(days / 7);

    for (let w = 0; w < weeks; w++) {
        const weekStartMs = w * 7 * dayMs;

        weeklyPlan.forEach((plan) => {
            // If the calculated day exceeds the requested duration, skip
            if ((w * 7) + plan.dayOffset > days) return;

            const groupId = Math.random().toString(36).substr(2, 9);
            const baseTime = now + weekStartMs + (dayMs * plan.dayOffset);

            // Create LinkedIn Post if connected
            if (connections.linkedin) {
                newPosts.push({
                id: Math.random().toString(36).substr(2, 9),
                campaignId,
                platform: Platform.LINKEDIN,
                content: "",
                assetType: plan.assetType,
                scheduledTime: baseTime + (9 * 3600000), // 9 AM
                status: PostStatus.DRAFT,
                strategy: plan.strategy,
                groupId
                });
            }

            // Create Twitter Post if connected
            if (connections.twitter) {
                newPosts.push({
                id: Math.random().toString(36).substr(2, 9),
                campaignId,
                platform: Platform.TWITTER,
                content: "",
                assetType: plan.assetType === AssetType.VIDEO ? AssetType.VIDEO : AssetType.IMAGE, // Twitter likes visuals
                scheduledTime: baseTime + (12 * 3600000), // 12 PM
                status: PostStatus.DRAFT,
                strategy: plan.strategy,
                groupId
                });
            }

            // Create Instagram Post if connected
            if (connections.instagram) {
                newPosts.push({
                id: Math.random().toString(36).substr(2, 9),
                campaignId,
                platform: Platform.INSTAGRAM,
                content: "",
                assetType: plan.assetType === AssetType.TEXT_ONLY ? AssetType.IMAGE : plan.assetType, // IG needs visuals
                scheduledTime: baseTime + (17 * 3600000), // 5 PM
                status: PostStatus.DRAFT,
                strategy: plan.strategy,
                groupId
                });
            }
        });
    }

    posts.push(...newPosts);
    return newPosts;
  }
};
