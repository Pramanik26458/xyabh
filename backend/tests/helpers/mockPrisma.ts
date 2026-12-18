import { Role, ActivityAction, ContentStatus, PlatformType, MediaType, PublishStatus } from '@prisma/client';

export class InMemoryPrismaMock {
  public users: any[] = [];
  public refreshTokens: any[] = [];
  public activityLogs: any[] = [];
  public contentItems: any[] = [];
  public platformContents: any[] = [];
  public mediaAssets: any[] = [];
  public contentMediaList: any[] = [];
  public publishingJobs: any[] = [];
  public contentReviews: any[] = [];
  public notifications: any[] = [];

  public user = {
    findUnique: jest.fn(async ({ where }: { where: { id?: string; email?: string } }) => {
      return this.users.find((u) => (where.id && u.id === where.id) || (where.email && u.email === where.email)) || null;
    }),
    findFirst: jest.fn(async ({ where }: any) => {
      return this.users.find((u) => {
        if (where.role && u.role !== where.role) return false;
        if (where.isActive !== undefined && u.isActive !== where.isActive) return false;
        return true;
      }) || null;
    }),
    findMany: jest.fn(async ({ where, skip = 0, take = 50 }: any = {}) => {
      let filtered = [...this.users];
      if (where?.role) filtered = filtered.filter((u) => u.role === where.role);
      if (where?.search) {
        const s = where.search.toLowerCase();
        filtered = filtered.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
      }
      return filtered.slice(skip, skip + take).map((u) => ({
        ...u,
        _count: { authoredContent: 0 },
      }));
    }),
    count: jest.fn(async ({ where }: any = {}) => {
      let filtered = [...this.users];
      if (where?.role) filtered = filtered.filter((u) => u.role === where.role);
      if (where?.isActive !== undefined) filtered = filtered.filter((u) => u.isActive === where.isActive);
      if (where?.id?.not) filtered = filtered.filter((u) => u.id !== where.id.not);
      return filtered.length;
    }),
    create: jest.fn(async ({ data }: any) => {
      const newUser = {
        id: data.id || `usr-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role || Role.EMPLOYEE,
        jobTitle: data.jobTitle || 'Staff Solutions Architect',
        avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.push(newUser);
      return newUser;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const idx = this.users.findIndex((u) => u.id === where.id);
      if (idx === -1) throw new Error('User not found');
      this.users[idx] = { ...this.users[idx], ...data, updatedAt: new Date() };
      return this.users[idx];
    }),
  };

  public refreshToken = {
    findUnique: jest.fn(async ({ where }: { where: { tokenHash: string } }) => {
      const token = this.refreshTokens.find((t) => t.tokenHash === where.tokenHash);
      if (!token) return null;
      const user = this.users.find((u) => u.id === token.userId);
      return { ...token, user };
    }),
    create: jest.fn(async ({ data }: any) => {
      const newToken = {
        id: `rt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
        revokedAt: null,
        replacedByTokenHash: null,
        createdAt: new Date(),
      };
      this.refreshTokens.push(newToken);
      return newToken;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const idx = this.refreshTokens.findIndex((t) => t.id === where.id);
      if (idx === -1) throw new Error('Refresh token not found');
      this.refreshTokens[idx] = { ...this.refreshTokens[idx], ...data };
      return this.refreshTokens[idx];
    }),
    updateMany: jest.fn(async ({ where, data }: any) => {
      let count = 0;
      this.refreshTokens.forEach((t, i) => {
        let match = true;
        if (where.userId && t.userId !== where.userId) match = false;
        if (where.tokenHash && t.tokenHash !== where.tokenHash) match = false;
        if (where.revokedAt === null && t.revokedAt !== null) match = false;
        if (match) {
          this.refreshTokens[i] = { ...this.refreshTokens[i], ...data };
          count++;
        }
      });
      return { count };
    }),
  };

  public mediaAsset = {
    findUnique: jest.fn(async ({ where }: any) => {
      const asset = this.mediaAssets.find((m) => (where.id && m.id === where.id) || (where.cloudinaryPublicId && m.cloudinaryPublicId === where.cloudinaryPublicId));
      if (!asset) return null;
      const uploadedBy = this.users.find((u) => u.id === asset.uploadedById);
      return { ...asset, uploadedBy };
    }),
    findMany: jest.fn(async ({ where, skip = 0, take = 50 }: any = {}) => {
      let filtered = [...this.mediaAssets];
      if (where?.uploadedById) filtered = filtered.filter((m) => m.uploadedById === where.uploadedById);
      if (where?.mediaType) filtered = filtered.filter((m) => m.mediaType === where.mediaType);
      return filtered.slice(skip, skip + take).map((m) => ({
        ...m,
        uploadedBy: this.users.find((u) => u.id === m.uploadedById),
      }));
    }),
    count: jest.fn(async ({ where }: any = {}) => {
      let filtered = [...this.mediaAssets];
      if (where?.uploadedById) filtered = filtered.filter((m) => m.uploadedById === where.uploadedById);
      if (where?.mediaType) filtered = filtered.filter((m) => m.mediaType === where.mediaType);
      return filtered.length;
    }),
    create: jest.fn(async ({ data }: any) => {
      const asset = {
        id: data.id || `med-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        originalFilename: data.originalFilename,
        mediaType: data.mediaType,
        mimeType: data.mimeType || 'image/png',
        url: data.url,
        secureUrl: data.secureUrl,
        cloudinaryPublicId: data.cloudinaryPublicId,
        format: data.format || 'png',
        bytes: data.bytes || 1024,
        sizeFormatted: data.sizeFormatted || '1.0 MB',
        width: data.width || 800,
        height: data.height || 600,
        durationSeconds: data.durationSeconds || null,
        uploadedById: data.uploadedById,
        createdAt: new Date(),
      };
      this.mediaAssets.push(asset);
      return { ...asset, uploadedBy: this.users.find((u) => u.id === asset.uploadedById) };
    }),
    delete: jest.fn(async ({ where }: any) => {
      const idx = this.mediaAssets.findIndex((m) => m.id === where.id);
      if (idx === -1) throw new Error('Asset not found');
      const deleted = this.mediaAssets.splice(idx, 1)[0];
      return deleted;
    }),
  };

  public contentItem = {
    findUnique: jest.fn(async ({ where }: any) => {
      return this._formatContentItem(where.id);
    }),
    findFirst: jest.fn(async ({ where }: any) => {
      const item = this.contentItems.find((c) => {
        if (where.id && c.id !== where.id) return false;
        if (where.deletedAt === null && c.deletedAt !== null) return false;
        if (where.authorId && c.authorId !== where.authorId) return false;
        return true;
      });
      if (!item) return null;
      return this._formatContentItem(item.id);
    }),
    findMany: jest.fn(async ({ where, skip = 0, take = 10, orderBy }: any = {}) => {
      let filtered = [...this.contentItems];
      if (where?.deletedAt === null) filtered = filtered.filter((c) => c.deletedAt === null);
      if (where?.authorId) filtered = filtered.filter((c) => c.authorId === where.authorId);
      if (where?.status) filtered = filtered.filter((c) => c.status === where.status);
      if (where?.platformContents?.some?.platform) {
        const plat = where.platformContents.some.platform;
        filtered = filtered.filter((c) => this.platformContents.some((pc) => pc.contentItemId === c.id && pc.platform === plat));
      }
      if (where?.OR) {
        // Simple search mock
        const s = where.OR[0]?.title?.contains?.toLowerCase();
        if (s) {
          filtered = filtered.filter((c) => c.title.toLowerCase().includes(s) || (c.brief && c.brief.toLowerCase().includes(s)));
        }
      }
      return filtered.slice(skip, skip + take).map((c) => this._formatContentItem(c.id));
    }),
    count: jest.fn(async ({ where }: any = {}) => {
      let filtered = [...this.contentItems];
      if (where?.deletedAt === null) filtered = filtered.filter((c) => c.deletedAt === null);
      if (where?.authorId) filtered = filtered.filter((c) => c.authorId === where.authorId);
      if (where?.status) filtered = filtered.filter((c) => c.status === where.status);
      return filtered.length;
    }),
    create: jest.fn(async ({ data }: any) => {
      const item = {
        id: data.id || `cnt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title: data.title,
        brief: data.brief || null,
        status: data.status || ContentStatus.DRAFT,
        contentVersion: data.contentVersion || 1,
        submittedAt: data.submittedAt || null,
        authorId: data.authorId,
        reviewerId: data.reviewerId || null,
        rejectionReason: data.rejectionReason || null,
        approvedAt: null,
        rejectedAt: null,
        publishedAt: null,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.contentItems.push(item);
      return item;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const idx = this.contentItems.findIndex((c) => c.id === where.id);
      if (idx === -1) throw new Error('ContentItem not found');

      const existing = this.contentItems[idx];
      let newVersion = existing.contentVersion || 1;
      if (data.contentVersion) {
        if (typeof data.contentVersion === 'object' && data.contentVersion.increment) {
          newVersion += data.contentVersion.increment;
        } else if (typeof data.contentVersion === 'number') {
          newVersion = data.contentVersion;
        }
      }

      this.contentItems[idx] = {
        ...existing,
        ...data,
        contentVersion: newVersion,
        updatedAt: new Date(),
      };
      return this.contentItems[idx];
    }),
    updateMany: jest.fn(async ({ where, data }: any) => {
      let count = 0;
      this.contentItems = this.contentItems.map((c) => {
        if (where?.id && c.id !== where.id) return c;
        if (where?.status && c.status !== where.status) return c;
        if (where?.contentVersion !== undefined && c.contentVersion !== where.contentVersion) return c;
        if (where?.deletedAt === null && c.deletedAt !== null) return c;

        count++;
        return {
          ...c,
          ...data,
          updatedAt: new Date(),
        };
      });
      return { count };
    }),
    delete: jest.fn(async ({ where }: any) => {
      const idx = this.contentItems.findIndex((c) => c.id === where.id);
      if (idx === -1) throw new Error('ContentItem not found');
      return this.contentItems.splice(idx, 1)[0];
    }),
  };

  public platformContent = {
    create: jest.fn(async ({ data }: any) => {
      const record = {
        id: `pc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        contentItemId: data.contentItemId,
        platform: data.platform,
        caption: data.caption || '',
        description: data.description || '',
        subject: data.subject || '',
        hashtags: data.hashtags || '',
        charLimit: data.charLimit || 3000,
        publishStatus: data.publishStatus || PublishStatus.NOT_CONNECTED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.platformContents.push(record);
      return record;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const idx = this.platformContents.findIndex((pc) => pc.id === where.id);
      if (idx !== -1) {
        this.platformContents[idx] = { ...this.platformContents[idx], ...data, updatedAt: new Date() };
        return this.platformContents[idx];
      }
      return null;
    }),
    deleteMany: jest.fn(async ({ where }: any) => {
      const initial = this.platformContents.length;
      this.platformContents = this.platformContents.filter((pc) => {
        if (where.contentItemId && pc.contentItemId === where.contentItemId) {
          if (where.platform?.notIn && !where.platform.notIn.includes(pc.platform)) return false;
          if (!where.platform) return false;
        }
        return true;
      });
      return { count: initial - this.platformContents.length };
    }),
  };

  public contentMedia = {
    create: jest.fn(async ({ data }: any) => {
      const record = {
        id: `cm-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        contentItemId: data.contentItemId,
        mediaAssetId: data.mediaAssetId,
        orderIndex: data.orderIndex || 0,
        createdAt: new Date(),
      };
      this.contentMediaList.push(record);
      return record;
    }),
    count: jest.fn(async ({ where }: any) => {
      return this.contentMediaList.filter((cm) => where.mediaAssetId && cm.mediaAssetId === where.mediaAssetId).length;
    }),
    deleteMany: jest.fn(async ({ where }: any) => {
      const initial = this.contentMediaList.length;
      this.contentMediaList = this.contentMediaList.filter((cm) => {
        if (where.contentItemId && cm.contentItemId === where.contentItemId) return false;
        if (where.mediaAssetId && cm.mediaAssetId === where.mediaAssetId) return false;
        return true;
      });
      return { count: initial - this.contentMediaList.length };
    }),
  };

  public publishingJob = {
    deleteMany: jest.fn(async ({ where }: any) => {
      return { count: 0 };
    }),
  };

  public activityLog = {
    create: jest.fn(async ({ data }: any) => {
      const log = {
        id: `act-${Date.now()}`,
        ...data,
        createdAt: new Date(),
      };
      this.activityLogs.push(log);
      return log;
    }),
  };

  public contentReview = {
    create: jest.fn(async ({ data }: any) => {
      const review = {
        id: `cr-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        contentItemId: data.contentItemId,
        submittedById: data.submittedById || null,
        reviewerId: data.reviewerId || null,
        action: data.action,
        reason: data.reason || null,
        contentVersion: data.contentVersion || 1,
        snapshot: data.snapshot || null,
        createdAt: new Date(),
      };
      this.contentReviews.push(review);
      return review;
    }),
    findMany: jest.fn(async ({ where, orderBy }: any = {}) => {
      let filtered = [...this.contentReviews];
      if (where?.contentItemId) filtered = filtered.filter((r) => r.contentItemId === where.contentItemId);
      if (where?.action) {
        if (typeof where.action === 'object' && Array.isArray(where.action.in)) {
          filtered = filtered.filter((r) => where.action.in.includes(r.action));
        } else {
          filtered = filtered.filter((r) => r.action === where.action);
        }
      }
      return filtered.map((r) => ({
        ...r,
        submittedBy: this.users.find((u) => u.id === r.submittedById) || null,
        reviewer: this.users.find((u) => u.id === r.reviewerId) || null,
      }));
    }),
    findFirst: jest.fn(async ({ where, orderBy }: any = {}) => {
      let filtered = [...this.contentReviews];
      if (where?.contentItemId) filtered = filtered.filter((r) => r.contentItemId === where.contentItemId);
      if (where?.action) {
        if (typeof where.action === 'object' && Array.isArray(where.action.in)) {
          filtered = filtered.filter((r) => where.action.in.includes(r.action));
        } else {
          filtered = filtered.filter((r) => r.action === where.action);
        }
      }
      const r = filtered[filtered.length - 1] || null;
      if (!r) return null;
      return {
        ...r,
        submittedBy: this.users.find((u) => u.id === r.submittedById) || null,
        reviewer: this.users.find((u) => u.id === r.reviewerId) || null,
      };
    }),
  };

  public notification = {
    create: jest.fn(async ({ data }: any) => {
      const notif = {
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type || 'INFO',
        isRead: data.isRead !== undefined ? data.isRead : false,
        linkUrl: data.linkUrl || null,
        createdAt: new Date(),
      };
      this.notifications.push(notif);
      return notif;
    }),
    createMany: jest.fn(async ({ data }: any) => {
      const records = data.map((d: any) => ({
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        userId: d.userId,
        title: d.title,
        message: d.message,
        type: d.type || 'INFO',
        isRead: d.isRead !== undefined ? d.isRead : false,
        linkUrl: d.linkUrl || null,
        createdAt: new Date(),
      }));
      this.notifications.push(...records);
      return { count: records.length };
    }),
    findMany: jest.fn(async ({ where, skip = 0, take = 50, orderBy }: any = {}) => {
      let filtered = [...this.notifications];
      if (where?.userId) filtered = filtered.filter((n) => n.userId === where.userId);
      if (where?.isRead !== undefined) filtered = filtered.filter((n) => n.isRead === where.isRead);
      return filtered.slice(skip, skip + take);
    }),
    count: jest.fn(async ({ where }: any = {}) => {
      let filtered = [...this.notifications];
      if (where?.userId) filtered = filtered.filter((n) => n.userId === where.userId);
      if (where?.isRead !== undefined) filtered = filtered.filter((n) => n.isRead === where.isRead);
      return filtered.length;
    }),
    findFirst: jest.fn(async ({ where }: any) => {
      return this.notifications.find((n) => {
        if (where.id && n.id !== where.id) return false;
        if (where.userId && n.userId !== where.userId) return false;
        return true;
      }) || null;
    }),
    update: jest.fn(async ({ where, data }: any) => {
      const idx = this.notifications.findIndex((n) => n.id === where.id);
      if (idx === -1) throw new Error('Notification not found');
      this.notifications[idx] = { ...this.notifications[idx], ...data };
      return this.notifications[idx];
    }),
    updateMany: jest.fn(async ({ where, data }: any) => {
      let count = 0;
      this.notifications = this.notifications.map((n) => {
        if (where?.userId && n.userId !== where.userId) return n;
        count++;
        return { ...n, ...data };
      });
      return { count };
    }),
  };

  private _formatContentItem(id: string) {
    const item = this.contentItems.find((c) => c.id === id);
    if (!item) return null;

    const author = this.users.find((u) => u.id === item.authorId);
    const reviewer = item.reviewerId ? this.users.find((u) => u.id === item.reviewerId) : null;
    const platformContents = this.platformContents.filter((pc) => pc.contentItemId === id);
    const mediaConnections = this.contentMediaList.filter((cm) => cm.contentItemId === id);
    const mediaAssets = mediaConnections.map((cm) => {
      const asset = this.mediaAssets.find((m) => m.id === cm.mediaAssetId);
      return {
        ...cm,
        mediaAsset: asset,
      };
    });
    const reviews = this.contentReviews.filter((r) => r.contentItemId === id);

    return {
      ...item,
      author,
      reviewer,
      platformContents,
      mediaAssets,
      reviews,
    };
  }

  public $transaction = jest.fn(async (arg: any) => {
    if (Array.isArray(arg)) {
      return Promise.all(arg);
    }
    if (typeof arg === 'function') {
      return arg(this);
    }
    return arg;
  });

  public $connect = jest.fn().mockResolvedValue(undefined);
  public $disconnect = jest.fn().mockResolvedValue(undefined);

  public reset() {
    this.users = [];
    this.refreshTokens = [];
    this.activityLogs = [];
    this.contentItems = [];
    this.platformContents = [];
    this.mediaAssets = [];
    this.contentMediaList = [];
    this.publishingJobs = [];
    this.contentReviews = [];
    this.notifications = [];
  }
}

export const mockPrisma = new InMemoryPrismaMock();
