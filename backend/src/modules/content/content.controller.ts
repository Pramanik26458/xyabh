import { Request, Response, NextFunction } from 'express';
import { contentService } from './content.service';
import { successResponse } from '../../utils/response';
import { ContentStatus, PlatformType } from '@prisma/client';

export class ContentController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contentService.createDraft(req.body, req.user!);
      return successResponse(res, result, 'Content draft created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as ContentStatus | undefined;
      const platform = req.query.platform as PlatformType | undefined;
      const authorId = req.query.authorId as string | undefined;
      const search = req.query.search as string | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const sortBy = (req.query.sortBy as any) || 'createdAt';
      const order = (req.query.order as any) || 'desc';

      const result = await contentService.listContent(req.user!, {
        status,
        platform,
        authorId,
        search,
        page,
        limit,
        sortBy,
        order,
      });

      return successResponse(res, result.items, 'Content items retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await contentService.getContentById(req.params.id as string, req.user!);
      return successResponse(res, item, 'Content item retrieved', 200);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await contentService.updateDraft(req.params.id as string, req.body, req.user!);
      return successResponse(res, updated, 'Content draft updated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await contentService.deleteContent(req.params.id as string, req.user!);
      return successResponse(res, null, 'Content item deleted successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async submit(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contentService.submitForReview(req.params.id as string, req.user!);
      return successResponse(res, result, 'Content submitted for review successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async approve(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contentService.approveContent(
        req.params.id as string,
        req.user!,
        req.body?.expectedVersion
      );
      return successResponse(res, result, 'Content approved successfully and marked ready for publishing', 200);
    } catch (error) {
      next(error);
    }
  }

  async reject(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contentService.rejectContent(
        req.params.id as string,
        req.user!,
        req.body.reason,
        req.body?.expectedVersion
      );
      return successResponse(res, result, 'Content rejected with feedback dispatched to author', 200);
    } catch (error) {
      next(error);
    }
  }

  async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await contentService.getReviewHistory(req.params.id as string, req.user!);
      return successResponse(res, reviews, 'Review history retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async getPendingQueue(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const search = req.query.search as string | undefined;
      const platform = req.query.platform as PlatformType | undefined;
      const authorId = req.query.authorId as string | undefined;

      const result = await contentService.listContent(req.user!, {
        status: ContentStatus.PENDING_REVIEW,
        search,
        platform,
        authorId,
        page,
        limit,
      });

      return successResponse(res, result.items, 'Pending review queue retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }
}

export const contentController = new ContentController();
