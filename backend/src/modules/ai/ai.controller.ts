import { Request, Response, NextFunction } from 'express';
import { aiService } from './ai.service';
import { successResponse } from '../../utils/response';

export class AIController {
  async generate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.generateContent(req.body);
      return successResponse(res, result, 'AI content generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async research(req: Request, res: Response, next: NextFunction) {
    try {
      const { query, maxResults, searchDepth } = req.body;
      const result = await aiService.conductResearch(query, maxResults, searchDepth);
      return successResponse(res, result, 'Research findings retrieved successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async rewrite(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.rewriteContent(req.body);
      return successResponse(res, result, 'Content rewritten successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async repurpose(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.repurposeContent(req.body);
      return successResponse(res, result, 'Content repurposed for target platform successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async hashtags(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.generateHashtags(req.body);
      return successResponse(res, result, 'Hashtags generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async ideas(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.generateIdeas(req.body);
      return successResponse(res, result, 'Campaign and content ideas generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async chat(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await aiService.chatAssistant(req.body);
      return successResponse(res, result, 'Assistant response generated successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AIController();
