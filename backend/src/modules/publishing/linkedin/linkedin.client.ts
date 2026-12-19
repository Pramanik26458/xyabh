import axios from 'axios';
import { logger } from '../../../config/logger';
import { AppError } from '../../../utils/response';

export interface LinkedInProfile {
  sub: string;
  name: string;
  givenName?: string;
  familyName?: string;
  email?: string;
  picture?: string;
  memberUrn: string;
}

export interface LinkedInCreatePostInput {
  text: string;
  mediaUrls?: string[];
  visibility?: 'PUBLIC' | 'CONNECTIONS';
}

export interface LinkedInCreatePostResult {
  id: string;
  text: string;
  status: 'PUBLISHED';
}

export class LinkedInClient {
  private accessToken: string | undefined;
  private memberUrn: string | undefined;

  constructor(options?: { accessToken?: string; memberUrn?: string }) {
    this.accessToken = (options?.accessToken || process.env.LINKEDIN_ACCESS_TOKEN || '').trim();
    this.memberUrn = (options?.memberUrn || process.env.LINKEDIN_MEMBER_URN || '').trim();
  }

  isConfigured(): boolean {
    const token = this.getAccessToken();
    return Boolean(token && token.length > 10);
  }

  private getAccessToken(): string {
    return (this.accessToken || process.env.LINKEDIN_ACCESS_TOKEN || '').trim();
  }

  private getMemberUrn(): string {
    return (this.memberUrn || process.env.LINKEDIN_MEMBER_URN || '').trim();
  }

  /**
   * Fetches user profile from LinkedIn API /v2/userinfo
   */
  async getProfile(): Promise<LinkedInProfile> {
    const token = this.getAccessToken();
    if (!token) {
      throw new AppError(
        'LinkedIn access token not configured in environment (LINKEDIN_ACCESS_TOKEN).',
        500,
        'LINKEDIN_CREDENTIALS_MISSING'
      );
    }

    try {
      const response = await axios.get('https://api.linkedin.com/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      const data = response.data;
      const sub = data.sub || '';
      const memberUrn = this.getMemberUrn() || `urn:li:person:${sub}`;

      return {
        sub,
        name: data.name || `${data.given_name || ''} ${data.family_name || ''}`.trim() || 'LinkedIn Member',
        givenName: data.given_name,
        familyName: data.family_name,
        email: data.email,
        picture: data.picture,
        memberUrn,
      };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      logger.error({ err: msg }, 'Failed to fetch LinkedIn profile');
      throw new AppError(`LinkedIn API error: ${msg}`, 502, 'LINKEDIN_API_ERROR');
    }
  }

  /**
   * Upload an image to LinkedIn and register it as a digital media asset
   */
  private async uploadImage(imageUrl: string, authorUrn: string): Promise<string | null> {
    const token = this.getAccessToken();

    try {
      // 1. Download image from secure URL
      const imgRes = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
      });
      const imgBuffer = Buffer.from(imgRes.data);
      const contentType = imgRes.headers['content-type'] || 'image/jpeg';

      // 2. Register upload request
      const registerRes = await axios.post(
        'https://api.linkedin.com/v2/assets?action=registerUpload',
        {
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
            owner: authorUrn,
            serviceRelationships: [
              {
                relationshipType: 'OWNER',
                identifier: 'urn:li:userGeneratedContent',
              },
            ],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      const uploadMechanism =
        registerRes.data?.value?.uploadMechanism?.[
          'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
        ];
      const uploadUrl = uploadMechanism?.uploadUrl;
      const assetUrn = registerRes.data?.value?.asset;

      if (!uploadUrl || !assetUrn) {
        logger.warn('Failed to obtain LinkedIn image upload URL');
        return null;
      }

      // 3. Upload raw binary to LinkedIn media endpoint
      await axios.put(uploadUrl, imgBuffer, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': contentType,
        },
        timeout: 20000,
      });

      logger.info({ assetUrn }, 'LinkedIn image asset uploaded successfully');
      return assetUrn;
    } catch (err: any) {
      logger.warn({ err: err.message, imageUrl }, 'LinkedIn image upload failed, falling back to text commentary');
      return null;
    }
  }

  /**
   * Publishes a post to LinkedIn via the UGC Posts API
   */
  async createPost(input: LinkedInCreatePostInput): Promise<LinkedInCreatePostResult> {
    const token = this.getAccessToken();
    if (!token) {
      throw new AppError(
        'LinkedIn access token not configured in environment.',
        500,
        'LINKEDIN_CREDENTIALS_MISSING'
      );
    }

    const profile = await this.getProfile();
    const authorUrn = profile.memberUrn;
    const visibility = input.visibility || 'PUBLIC';

    let shareMediaCategory = 'NONE';
    const mediaList: any[] = [];

    // Process image attachments if available
    if (input.mediaUrls && input.mediaUrls.length > 0) {
      const firstImageUrl = input.mediaUrls[0];
      const assetUrn = await this.uploadImage(firstImageUrl, authorUrn);

      if (assetUrn) {
        shareMediaCategory = 'IMAGE';
        mediaList.push({
          status: 'READY',
          description: { text: input.text.slice(0, 100) },
          media: assetUrn,
          title: { text: 'PostKaro Update' },
        });
      }
    }

    const ugcPayload: Record<string, any> = {
      author: authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: input.text,
          },
          shareMediaCategory,
          ...(mediaList.length > 0 ? { media: mediaList } : {}),
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': visibility,
      },
    };

    try {
      const response = await axios.post('https://api.linkedin.com/v2/ugcPosts', ugcPayload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        timeout: 15000,
      });

      const postId = response.data?.id || `urn:li:share:${Date.now()}`;
      logger.info({ postId, author: authorUrn }, 'Successfully published post to LinkedIn');

      return {
        id: postId,
        text: input.text,
        status: 'PUBLISHED',
      };
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.description ||
        err.message ||
        'Unknown LinkedIn API error';

      logger.error({ err: errorMsg, status: err.response?.status }, 'LinkedIn createPost failed');
      throw new AppError(`LinkedIn publishing failed: ${errorMsg}`, 502, 'LINKEDIN_PUBLISH_FAILED');
    }
  }
}

export const linkedInClient = new LinkedInClient();
