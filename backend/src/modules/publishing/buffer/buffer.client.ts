import axios, { AxiosInstance } from 'axios';
import { env } from '../../../config/env';
import { logger } from '../../../config/logger';
import { AppError } from '../../../utils/response';
import { PlatformType } from '@prisma/client';
import {
  BufferAccount,
  BufferChannel,
  BufferCreatePostInput,
  BufferMappedChannel,
  BufferPlatformCoverage,
  BufferVerificationResult,
} from './buffer.types';

export class BufferClient {
  private axiosInstance: AxiosInstance;
  private apiUrl: string;
  private apiKey: string | undefined;
  private timeoutMs: number;

  private static readonly EXPECTED_PLATFORMS: PlatformType[] = [
    PlatformType.LINKEDIN,
    PlatformType.INSTAGRAM,
    PlatformType.FACEBOOK,
    PlatformType.YOUTUBE,
  ];

  constructor(options?: { apiUrl?: string; apiKey?: string; timeoutMs?: number }) {
    this.apiUrl = options?.apiUrl || env.BUFFER_API_URL || 'https://api.buffer.com';
    this.apiKey = options?.apiKey !== undefined ? options.apiKey : env.BUFFER_API_KEY;
    this.timeoutMs = options?.timeoutMs || env.BUFFER_TIMEOUT_MS || 15000;

    this.axiosInstance = axios.create({
      baseURL: this.apiUrl,
      timeout: this.timeoutMs,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Helper to execute GraphQL queries against the Buffer API
   */
  async executeQuery<T>(query: string, variables?: Record<string, any>): Promise<T> {
    if (!this.apiKey || this.apiKey.trim().length === 0) {
      throw new AppError(
        'Buffer API credentials missing. Please configure BUFFER_API_KEY in the server environment.',
        500,
        'BUFFER_CREDENTIALS_MISSING'
      );
    }

    try {
      const response = await this.axiosInstance.post(
        '',
        { query, variables },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data?.errors && response.data.errors.length > 0) {
        const firstError = response.data.errors[0];
        const errorMessage = firstError.message || 'Unknown GraphQL error from Buffer API';

        logger.error(
          { error: errorMessage, code: firstError.extensions?.code },
          'Buffer GraphQL returned error'
        );

        if (
          errorMessage.toLowerCase().includes('unauthorized') ||
          errorMessage.toLowerCase().includes('invalid token') ||
          errorMessage.toLowerCase().includes('unauthenticated') ||
          firstError.extensions?.code === 'UNAUTHENTICATED'
        ) {
          throw new AppError(
            'Buffer API authentication failed: Invalid or expired API credentials.',
            401,
            'BUFFER_AUTHENTICATION_FAILED'
          );
        }

        throw new AppError(
          `Buffer GraphQL Error: ${errorMessage}`,
          502,
          'BUFFER_GRAPHQL_ERROR'
        );
      }

      return response.data?.data as T;
    } catch (err: any) {
      // Re-throw already handled AppErrors
      if (err instanceof AppError) {
        throw err;
      }

      // Handle Axios HTTP level errors
      if (err.response) {
        const status = err.response.status;
        const responseData = err.response.data;

        if (status === 401 || status === 403) {
          throw new AppError(
            'Buffer API authentication failed: Invalid or unauthorized API key.',
            401,
            'BUFFER_AUTHENTICATION_FAILED'
          );
        }

        const msg =
          responseData?.message ||
          (Array.isArray(responseData?.errors) && responseData.errors[0]?.message) ||
          `Buffer API returned HTTP ${status}`;

        throw new AppError(`Buffer API error: ${msg}`, 502, 'BUFFER_API_ERROR');
      }

      // Handle Network timeouts and aborted requests
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        throw new AppError(
          `Buffer API connection timed out after ${this.timeoutMs}ms.`,
          504,
          'BUFFER_TIMEOUT'
        );
      }

      // Handle other network connection errors
      logger.error({ err: err.message }, 'Failed to connect to Buffer API');
      throw new AppError(
        `Failed to reach Buffer API: ${err.message}`,
        502,
        'BUFFER_NETWORK_ERROR'
      );
    }
  }

  /**
   * Retrieve the current Buffer Account and associated Organizations
   */
  async getAccount(): Promise<BufferAccount> {
    const query = `
      query GetBufferAccount {
        account {
          id
          email
          organizations {
            id
            name
            ownerEmail
          }
        }
      }
    `;

    const result = await this.executeQuery<{ account: BufferAccount }>(query);

    if (!result?.account) {
      throw new AppError(
        'Unable to retrieve Buffer account information from GraphQL response.',
        502,
        'BUFFER_ACCOUNT_NOT_FOUND'
      );
    }

    return result.account;
  }

  /**
   * Retrieve connected channels for a specific Organization
   */
  async getChannels(organizationId: string): Promise<BufferChannel[]> {
    if (!organizationId || organizationId.trim().length === 0) {
      throw new AppError(
        'Organization ID is required to fetch Buffer channels.',
        400,
        'BUFFER_ORGANIZATION_ID_REQUIRED'
      );
    }

    const query = `
      query GetBufferChannels($input: ChannelsInput!) {
        channels(input: $input) {
          id
          name
          displayName
          service
          avatar
          isDisconnected
        }
      }
    `;

    const variables = {
      input: {
        organizationId,
      },
    };

    const result = await this.executeQuery<{ channels: BufferChannel[] }>(query, variables);

    return result?.channels || [];
  }

  /**
   * Maps Buffer's service string to the system's PlatformType enum
   */
  mapServiceToPlatform(service: string): PlatformType | null {
    const normalized = service.toLowerCase().trim();
    switch (normalized) {
      case 'linkedin':
        return PlatformType.LINKEDIN;
      case 'instagram':
        return PlatformType.INSTAGRAM;
      case 'facebook':
        return PlatformType.FACEBOOK;
      case 'youtube':
        return PlatformType.YOUTUBE;
      default:
        return null;
    }
  }

  /**
   * Perform comprehensive, credential-safe Buffer connection verification
   */
  async verifyConnection(preferredOrgId?: string): Promise<BufferVerificationResult> {
    // 1. Query Account and Organizations
    const account = await this.getAccount();

    if (!account.organizations || account.organizations.length === 0) {
      throw new AppError(
        'Buffer account has no active organizations.',
        404,
        'BUFFER_NO_ORGANIZATIONS'
      );
    }

    // 2. Select target organization
    const targetOrgId =
      preferredOrgId ||
      env.BUFFER_DEFAULT_ORGANIZATION_ID ||
      env.BUFFER_ORGANIZATION_ID ||
      account.organizations[0]?.id;

    const selectedOrg =
      account.organizations.find((o) => o.id === targetOrgId) || account.organizations[0];

    // 3. Query channels for the organization
    const channels = await this.getChannels(selectedOrg.id);

    // 4. Map channels and identify platform coverage
    const mappedChannels: BufferMappedChannel[] = channels.map((c) => {
      const targetPlatform = this.mapServiceToPlatform(c.service);
      return {
        channelId: c.id,
        name: c.name,
        displayName: c.displayName || c.name,
        service: c.service,
        targetPlatform,
        isConnected: !c.isDisconnected,
        avatar: c.avatar,
      };
    });

    const connectedPlatforms = mappedChannels
      .filter((c) => c.isConnected && c.targetPlatform !== null)
      .map((c) => c.targetPlatform as PlatformType);

    // Unique connected platform set
    const uniqueConnectedPlatforms = Array.from(new Set(connectedPlatforms));

    const missingPlatforms = BufferClient.EXPECTED_PLATFORMS.filter(
      (p) => !uniqueConnectedPlatforms.includes(p)
    );

    const coveragePercentage = `${Math.round(
      (uniqueConnectedPlatforms.length / BufferClient.EXPECTED_PLATFORMS.length) * 100
    )}%`;

    const coverage: BufferPlatformCoverage = {
      connectedPlatforms: uniqueConnectedPlatforms,
      missingPlatforms,
      totalExpectedPlatforms: BufferClient.EXPECTED_PLATFORMS.length,
      coveragePercentage,
    };

    logger.info(
      {
        orgId: selectedOrg.id,
        orgName: selectedOrg.name,
        connectedCount: uniqueConnectedPlatforms.length,
        missingCount: missingPlatforms.length,
      },
      'Buffer connection verification completed'
    );

    return {
      connected: true,
      authenticated: true,
      account: {
        id: account.id,
        email: account.email,
      },
      organization: {
        id: selectedOrg.id,
        name: selectedOrg.name,
        ownerEmail: selectedOrg.ownerEmail,
      },
      channels: mappedChannels,
      platformCoverage: coverage,
      verifiedAt: new Date().toISOString(),
    };
  }

  /**
   * Create a post (now, scheduled, or queued) on a specific channel via Buffer GraphQL API
   */
  async createPost(
    input: BufferCreatePostInput
  ): Promise<{ id: string; text?: string; status?: string; dueAt?: string }> {
    const mode = input.mode || 'shareNow';

    const mutation = `
      mutation CreatePost($input: CreatePostInput!) {
        createPost(input: $input) {
          __typename
          ... on PostActionSuccess {
            post {
              id
              text
              status
              dueAt
            }
          }
          ... on MutationError {
            message
          }
        }
      }
    `;

    if (mode === 'customScheduled') {
      if (!input.dueAt) {
        throw new AppError(
          'A scheduled date and time (dueAt) is required when scheduling a post.',
          400,
          'BUFFER_SCHEDULE_TIME_REQUIRED'
        );
      }
      const dueDate = new Date(input.dueAt);
      if (Number.isNaN(dueDate.getTime()) || dueDate.getTime() <= Date.now()) {
        throw new AppError(
          'Scheduled time must be a valid date and time in the future.',
          400,
          'BUFFER_INVALID_SCHEDULE_TIME'
        );
      }
    }

    const assets =
      input.mediaUrls && input.mediaUrls.length > 0
        ? input.mediaUrls.map((url) => {
            const isVideo = /\.(mp4|mov|avi|webm|mkv)($|\?)/i.test(url);
            return isVideo ? { video: { url } } : { image: { url } };
          })
        : [];

    const createPostInput: Record<string, any> = {
      channelId: input.channelId,
      text: input.text,
      schedulingType: 'automatic',
      mode,
      needsApproval: false,
      assets,
    };

    if (mode === 'customScheduled' && input.dueAt) {
      createPostInput.dueAt = new Date(input.dueAt).toISOString();
    }

    // Determine platform-specific metadata required by Buffer GraphQL API
    if (input.metadata) {
      createPostInput.metadata = input.metadata;
    } else {
      let service = (
        input.service ||
        (input.platform ? String(input.platform).toLowerCase() : '') ||
        (input.channelId === env.BUFFER_INSTAGRAM_CHANNEL_ID ? 'instagram' : '') ||
        (input.channelId === env.BUFFER_FACEBOOK_CHANNEL_ID ? 'facebook' : '')
      ).toLowerCase();

      // If service is not yet known, attempt to match from connected channels
      if (!service && input.channelId) {
        try {
          const account = await this.getAccount();
          const orgId = account.organizations[0]?.id;
          if (orgId) {
            const channels = await this.getChannels(orgId);
            const found = channels.find((c) => c.id === input.channelId);
            if (found?.service) {
              service = found.service.toLowerCase();
            }
          }
        } catch {
          // Graceful fallback if offline or channels query fails
        }
      }

      if (service === 'instagram' && assets.length === 0) {
        throw new AppError(
          'Instagram requires at least one image or video asset to publish or schedule.',
          400,
          'INSTAGRAM_MEDIA_REQUIRED'
        );
      }

      const metadata: Record<string, any> = {};

      if (service === 'instagram') {
        metadata.instagram = {
          type: input.postType || 'post',
          shouldShareToFeed: input.shouldShareToFeed ?? true,
        };
      } else if (service === 'facebook') {
        metadata.facebook = {
          type: input.postType || 'post',
        };
      }

      if (Object.keys(metadata).length > 0) {
        createPostInput.metadata = metadata;
      }
    }

    logger.info(
      { channelId: input.channelId, mode, mediaCount: assets.length, dueAt: createPostInput.dueAt },
      'Sending createPost mutation to Buffer GraphQL API'
    );

    const data = await this.executeQuery<{
      createPost: {
        __typename?: string;
        post?: { id: string; text?: string; status?: string; dueAt?: string };
        message?: string;
      };
    }>(mutation, { input: createPostInput });

    if (!data?.createPost) {
      throw new AppError('Empty response from Buffer createPost API', 502, 'BUFFER_EMPTY_RESPONSE');
    }

    if (data.createPost.message) {
      logger.error(
        { error: data.createPost.message, typename: data.createPost.__typename },
        'Buffer createPost returned MutationError'
      );
      throw new AppError(
        `Buffer post creation failed: ${data.createPost.message}`,
        400,
        'BUFFER_MUTATION_ERROR'
      );
    }

    if (!data.createPost.post) {
      throw new AppError(
        `Buffer post creation did not return a post object (${data.createPost.__typename || 'unknown response'})`,
        502,
        'BUFFER_POST_CREATION_FAILED'
      );
    }

    return data.createPost.post;
  }
}

export const bufferClient = new BufferClient();
