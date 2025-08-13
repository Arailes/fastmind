import { Request, Response, NextFunction } from 'express';
import { BaseRouter } from './base.router';
import { RecommendationService } from '../services/recommendation.service';
import { AIProxyService } from '../services/ai.service';
import { RecommendationSchema } from '../models/schemas';
import { aiRateLimit } from '../middleware/rateLimit';
import { AppError } from '../middleware/errorHandler';

export class RecommendationRouter extends BaseRouter {
  private recommendationService: RecommendationService;
  private aiService: AIProxyService;

  constructor() {
    super();
    this.recommendationService = RecommendationService.getInstance();
    this.aiService = AIProxyService.getInstance();
  }

  protected initializeRoutes(): void {
    // Get recommendations
    this.router.get(
      '/',
      this.authenticatedRoute(),
      this.getRecommendations.bind(this)
    );

    // Get AI-generated recommendations
    this.router.post(
      '/generate',
      [this.authenticatedRoute(), aiRateLimit],
      this.generateRecommendation.bind(this)
    );

    // Create custom recommendation
    this.router.post(
      '/',
      this.authenticatedRoute(),
      this.createRecommendation.bind(this)
    );
  }

  private async getRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, locale } = req.query;

      if (!type || !locale) {
        throw new AppError(400, 'Missing required query parameters: type, locale');
      }

      const recommendations = await this.recommendationService.getRecommendations(
        req.user!.uid,
        type as any,
        locale as string
      );
      res.json(recommendations);
    } catch (error) {
      next(error);
    }
  }

  private async generateRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, context } = req.body;

      if (!type || !context) {
        throw new AppError(400, 'Missing required parameters: type, context');
      }

      const aiRecommendation = await this.aiService.generateRecommendation(
        {
          userId: req.user!.uid,
          ...context,
        },
        type
      );

      // Store the AI-generated recommendation
      const recommendation = await this.recommendationService.createRecommendation({
        userId: req.user!.uid,
        type,
        content: aiRecommendation,
        context: {
          ...context,
          generated: true,
        },
      });

      res.status(201).json(recommendation);
    } catch (error) {
      next(error);
    }
  }

  private async createRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const recommendationData = RecommendationSchema.omit({
        id: true,
        createdAt: true,
        expiresAt: true,
      }).parse({
        ...req.body,
        userId: req.user!.uid,
      });

      const recommendation = await this.recommendationService.createRecommendation(
        recommendationData
      );
      res.status(201).json(recommendation);
    } catch (error) {
      next(error);
    }
  }
}
