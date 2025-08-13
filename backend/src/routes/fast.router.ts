import { Request, Response, NextFunction } from 'express';
import { BaseRouter } from './base.router';
import { FastService } from '../services/fast.service';
import { FastSessionSchema } from '../models/schemas';
import { AppError } from '../middleware/errorHandler';

export class FastRouter extends BaseRouter {
  private fastService: FastService;

  constructor() {
    super();
    this.fastService = FastService.getInstance();
  }

  protected initializeRoutes(): void {
    // Start fast
    this.router.post(
      '/start',
      this.authenticatedRoute(),
      this.startFast.bind(this)
    );

    // Stop fast
    this.router.post(
      '/stop',
      this.authenticatedRoute(),
      this.stopFast.bind(this)
    );

    // Get active fast
    this.router.get(
      '/active',
      this.authenticatedRoute(),
      this.getActiveFast.bind(this)
    );

    // Get fast history
    this.router.get(
      '/history',
      this.authenticatedRoute(),
      this.getFastHistory.bind(this)
    );
  }

  private async startFast(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { protocolType } = FastSessionSchema.pick({
        protocolType: true,
      }).parse(req.body);

      const fast = await this.fastService.startFast(req.user!.uid, protocolType);
      res.status(201).json(fast);
    } catch (error) {
      next(error);
    }
  }

  private async stopFast(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { mood } = FastSessionSchema.pick({ mood: true }).partial().parse(req.body);
      const fast = await this.fastService.stopFast(req.user!.uid, mood);
      res.json(fast);
    } catch (error) {
      next(error);
    }
  }

  private async getActiveFast(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const fast = await this.fastService.getActiveFast(req.user!.uid);
      if (!fast) {
        res.status(404).json({ message: 'No active fast found' });
        return;
      }
      res.json(fast);
    } catch (error) {
      next(error);
    }
  }

  private async getFastHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;

      if (isNaN(limit) || limit < 1 || limit > 100) {
        throw new AppError(400, 'Invalid limit parameter');
      }

      if (startDate && isNaN(startDate.getTime())) {
        throw new AppError(400, 'Invalid startDate parameter');
      }

      const history = await this.fastService.getFastHistory(
        req.user!.uid,
        limit,
        startDate
      );
      res.json(history);
    } catch (error) {
      next(error);
    }
  }
}
