import { Express } from 'express';
import { UserRouter } from './user.router';
import { FastRouter } from './fast.router';
import { RecommendationRouter } from './recommendation.router';

export function setupRoutes(app: Express): void {
  // User routes
  const userRouter = new UserRouter();
  app.use('/users', userRouter.getRouter());

  // Fast session routes
  const fastRouter = new FastRouter();
  app.use('/fasts', fastRouter.getRouter());

  // Recommendation routes
  const recommendationRouter = new RecommendationRouter();
  app.use('/recommendations', recommendationRouter.getRouter());

  // Health check route
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });
}
