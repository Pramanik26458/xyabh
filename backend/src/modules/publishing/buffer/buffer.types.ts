import { PlatformType } from '@prisma/client';

export interface BufferOrganization {
  id: string;
  name: string;
  ownerEmail?: string;
}

export interface BufferAccount {
  id: string;
  email: string;
  organizations: BufferOrganization[];
}

export interface BufferChannel {
  id: string;
  name: string;
  displayName?: string;
  service: string; // e.g. 'facebook', 'instagram', 'linkedin', 'youtube'
  avatar?: string;
  isDisconnected: boolean;
}

export interface BufferMappedChannel {
  channelId: string;
  name: string;
  displayName: string;
  service: string;
  targetPlatform: PlatformType | null;
  isConnected: boolean;
  avatar?: string;
}

export interface BufferPlatformCoverage {
  connectedPlatforms: PlatformType[];
  missingPlatforms: PlatformType[];
  totalExpectedPlatforms: number;
  coveragePercentage: string;
}

export interface BufferVerificationResult {
  connected: boolean;
  authenticated: boolean;
  account: {
    id: string;
    email: string;
  };
  organization: {
    id: string;
    name: string;
    ownerEmail?: string;
  };
  channels: BufferMappedChannel[];
  platformCoverage: BufferPlatformCoverage;
  verifiedAt: string;
}

export type BufferShareMode = 'shareNow' | 'addToQueue' | 'customScheduled';

export interface BufferCreatePostInput {
  channelId: string;
  text: string;
  mode?: BufferShareMode;
  dueAt?: string;
  mediaUrls?: string[];
  service?: string;
  platform?: PlatformType;
  postType?: 'post' | 'story' | 'reel';
  shouldShareToFeed?: boolean;
  metadata?: Record<string, any>;
}

export interface BufferCreatedPost {
  id: string;
  text?: string;
  status?: string;
  dueAt?: string;
}

export interface BufferPublishResultItem {
  platform: PlatformType;
  channelId: string;
  channelName: string;
  success: boolean;
  status?: 'PUBLISHED' | 'SCHEDULED' | 'FAILED';
  scheduledFor?: string;
  externalPostId?: string;
  error?: string;
}

export interface BufferPublishContentResult {
  contentItemId: string;
  mode: BufferShareMode;
  totalPlatforms: number;
  publishedCount: number;
  failedCount: number;
  results: BufferPublishResultItem[];
}
