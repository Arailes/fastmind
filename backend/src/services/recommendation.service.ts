import { Recommendation, RecommendationSchema } from '../models/schemas';
import { BaseService } from './base.service';
import { AppError } from '../middleware/errorHandler';
import { cacheGet, cacheSet } from '../utils/redis';
import { logger } from '../utils/logger';

export class RecommendationService extends BaseService<Recommendation> {
  private static instance: RecommendationService;

  private constructor() {
    super('recommendations');
  }

  public static getInstance(): RecommendationService {
    if (!RecommendationService.instance) {
      RecommendationService.instance = new RecommendationService();
    }
    return RecommendationService.instance;
  }

  async getRecommendations(
    userId: string,
    type: Recommendation['type'],
    locale: string
  ): Promise<Recommendation[]> {
    const cacheKey = `recommendations:${userId}:${type}:${locale}`;
    const cachedRecommendations = await cacheGet<Recommendation[]>(cacheKey);

    if (cachedRecommendations) {
      return cachedRecommendations;
    }

    const recommendations = await this.query(
      [
        ['userId', '==', userId],
        ['type', '==', type],
        ['content.locale', '==', locale],
      ],
      { field: 'createdAt', direction: 'desc' },
      5
    );

    if (recommendations.length > 0) {
      await cacheSet(cacheKey, recommendations, 3600); // Cache for 1 hour
    }

    return recommendations;
  }

  async createRecommendation(
    data: Omit<Recommendation, 'id' | 'createdAt' | 'expiresAt'>
  ): Promise<Recommendation> {
    try {
      // Validate recommendation data
      RecommendationSchema.omit({ id: true, createdAt: true, expiresAt: true }).parse(
        data
      );

      // Set expiration date (24 hours from now)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const recommendation = await this.create({
        ...data,
        expiresAt,
      });

      // Clear cache for this user's recommendations of this type
      await cacheDelete(
        `recommendations:${data.userId}:${data.type}:${data.content.locale}`
      );

      return recommendation;
    } catch (error) {
      logger.error('Error creating recommendation:', error);
      throw error;
    }
  }

  async getRecommendationsByContext(
    userId: string,
    context: {
      type: Recommendation['type'];
      locale: string;
      timeOfDay: string;
      userGoal: string;
      userLevel: string;
    }
  ): Promise<Recommendation[]> {
    const cacheKey = `recommendations:context:${userId}:${JSON.stringify(context)}`;
    const cachedRecommendations = await cacheGet<Recommendation[]>(cacheKey);

    if (cachedRecommendations) {
      return cachedRecommendations;
    }

    const recommendations = await this.query(
      [
        ['userId', '==', userId],
        ['type', '==', context.type],
        ['content.locale', '==', context.locale],
        ['context.timeOfDay', '==', context.timeOfDay],
        ['context.userGoal', '==', context.userGoal],
        ['context.userLevel', '==', context.userLevel],
      ],
      { field: 'createdAt', direction: 'desc' },
      3
    );

    if (recommendations.length > 0) {
      await cacheSet(cacheKey, recommendations, 3600); // Cache for 1 hour
    }

    return recommendations;
  }

  async deleteExpiredRecommendations(): Promise<void> {
    try {
      const now = new Date();
      const expiredRecs = await this.query([['expiresAt', '<=', now]]);

      await Promise.all(
        expiredRecs.map((rec) => this.delete(rec.id))
      );

      logger.info(`Deleted ${expiredRecs.length} expired recommendations`);
    } catch (error) {
      logger.error('Error deleting expired recommendations:', error);
      throw error;
    }
  }
}
