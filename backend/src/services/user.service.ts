import { User, UserSchema } from '../models/schemas';
import { BaseService } from './base.service';
import { AppError } from '../middleware/errorHandler';
import { auth } from '../utils/firebase';
import { cacheGet, cacheSet } from '../utils/redis';

export class UserService extends BaseService<User> {
  private static instance: UserService;

  private constructor() {
    super('users');
  }

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    try {
      // Validate user data
      UserSchema.omit({ id: true, createdAt: true, updatedAt: true }).parse(userData);

      // Create Firebase auth user
      const userRecord = await auth.createUser({
        email: userData.email,
        emailVerified: false,
        displayName: userData.name,
      });

      // Create user document
      const user = await this.create({
        ...userData,
        id: userRecord.uid,
      });

      return user;
    } catch (error) {
      if (error.code === 'auth/email-already-exists') {
        throw new AppError(400, 'Email already exists');
      }
      throw error;
    }
  }

  async getUserProfile(userId: string): Promise<User> {
    const cacheKey = `user:${userId}`;
    const cachedUser = await cacheGet<User>(cacheKey);

    if (cachedUser) {
      return cachedUser;
    }

    const user = await this.get(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    await cacheSet(cacheKey, user, 3600); // Cache for 1 hour
    return user;
  }

  async updateUserProfile(userId: string, updateData: Partial<User>): Promise<User> {
    const user = await this.get(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Validate update data
    UserSchema.partial().parse(updateData);

    const updatedUser = await this.update(userId, updateData);
    await cacheSet(`user:${userId}`, updatedUser, 3600);

    return updatedUser;
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await auth.deleteUser(userId);
      await this.delete(userId);
      await cacheDelete(`user:${userId}`);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        throw new AppError(404, 'User not found');
      }
      throw error;
    }
  }

  async exportUserData(userId: string): Promise<{
    profile: User;
    fasts: any[];
    recommendations: any[];
  }> {
    const user = await this.getUserProfile(userId);
    const fasts = []; // TODO: Implement fast session export
    const recommendations = []; // TODO: Implement recommendations export

    return {
      profile: user,
      fasts,
      recommendations,
    };
  }
}
