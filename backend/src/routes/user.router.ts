import { Request, Response, NextFunction } from 'express';
import { BaseRouter } from './base.router';
import { UserService } from '../services/user.service';
import { UserSchema } from '../models/schemas';
import { AppError } from '../middleware/errorHandler';

export class UserRouter extends BaseRouter {
  private userService: UserService;

  constructor() {
    super();
    this.userService = UserService.getInstance();
  }

  protected initializeRoutes(): void {
    // Create user
    this.router.post(
      '/signup',
      this.rateLimitedRoute(),
      this.createUser.bind(this)
    );

    // Get user profile
    this.router.get(
      '/:id/profile',
      this.authenticatedRoute(),
      this.getUserProfile.bind(this)
    );

    // Update user profile
    this.router.patch(
      '/:id/profile',
      this.authenticatedRoute(),
      this.updateUserProfile.bind(this)
    );

    // Export user data
    this.router.post(
      '/:id/export',
      this.authenticatedRoute(),
      this.exportUserData.bind(this)
    );

    // Delete user
    this.router.delete(
      '/:id',
      this.authenticatedRoute(),
      this.deleteUser.bind(this)
    );
  }

  private async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userData = UserSchema.omit({
        id: true,
        createdAt: true,
        updatedAt: true,
        isPremium: true,
      }).parse(req.body);

      const user = await this.userService.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }

  private async getUserProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.params.id !== req.user?.uid) {
        throw new AppError(403, 'Unauthorized access to user profile');
      }

      const user = await this.userService.getUserProfile(req.params.id);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  private async updateUserProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.params.id !== req.user?.uid) {
        throw new AppError(403, 'Unauthorized access to user profile');
      }

      const updateData = UserSchema.partial().parse(req.body);
      const user = await this.userService.updateUserProfile(req.params.id, updateData);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  private async exportUserData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.params.id !== req.user?.uid) {
        throw new AppError(403, 'Unauthorized access to user data');
      }

      const data = await this.userService.exportUserData(req.params.id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  private async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.params.id !== req.user?.uid) {
        throw new AppError(403, 'Unauthorized access to delete user');
      }

      await this.userService.deleteUser(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
