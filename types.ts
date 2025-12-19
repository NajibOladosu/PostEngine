
export enum Platform {
  LINKEDIN = 'LinkedIn',
  TWITTER = 'Twitter (X)',
  INSTAGRAM = 'Instagram'
}

export enum PostStatus {
  DRAFT = 'Draft',
  SCHEDULED = 'Scheduled',
  POSTED = 'Posted',
  FAILED = 'Failed'
}

export enum StrategyType {
  PAIN_POINT = 'Pain-Point Focused',
  BENEFIT = 'Benefit Focused',
  BUILD_IN_PUBLIC = 'Building in Public',
  FEATURE_SPOTLIGHT = 'Feature Spotlight'
}

export enum AssetType {
  IMAGE = 'Image',
  VIDEO = 'Video',
  TEXT_ONLY = 'Text Only',
  CAROUSEL = 'Carousel'
}

export interface BrandProfile {
  id?: string;
  name: string;
  url: string;
  description: string;
  targetAudience: string;
  toneOfVoice: string;
  logo: string | null; // Base64 string
  colors: {
    primary: string;
    secondary: string;
  };
  assets: {
    screenshots: string[]; // Base64 strings
    videoIds: string[]; // Google Drive IDs
  };
  socialHandles?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
  connections?: {
    linkedin: boolean;
    twitter: boolean;
    instagram: boolean;
  };
}

export interface SaaSInfo {
  url: string;
  description: string;
  targetAudience: string;
  screenshots: string[]; // Base64 strings
}

export interface AnalysisResult {
  painPoints: string[];
  benefits: string[];
  angles: string[];
  productTruth: string;
}

export interface Campaign {
  id: string;
  brandId: string;
  name: string;
  analysis: AnalysisResult | null;
  createdAt: number;
}

export interface Post {
  id: string;
  brandId: string;
  campaignId: string;
  platform: Platform;
  content: string;
  assetType: AssetType;
  assetUrl?: string; // Could be a generated image URL, Drive ID, or uploaded screenshot
  scheduledTime: number; // Timestamp
  status: PostStatus;
  strategy: StrategyType;
  groupId?: string; // To group related posts across platforms
  metrics?: {
    likes: number;
    clicks: number;
    impressions: number;
  };
  visualHeadline?: string;
  visualSubtext?: string;
  imagePrompt?: string;
}

export interface DriveVideo {
  id: string;
  name: string;
  thumbnailLink?: string;
}
