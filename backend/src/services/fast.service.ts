import { FastSession, FastSessionSchema } from '../models/schemas';
import { BaseService } from './base.service';
import { AppError } from '../middleware/errorHandler';
import { cacheGet, cacheSet } from '../utils/redis';

export class FastService extends BaseService<FastSession> {
  private static instance: FastService;

  private constructor() {
    super('fast_sessions');
  }

  public static getInstance(): FastService {
    if (!FastService.instance) {
      FastService.instance = new FastService();
    }
    return FastService.instance;
  }

  async startFast(
    userId: string,
    protocolType: FastSession['protocolType']
  ): Promise<FastSession> {
    // Check if user has an active fast
    const activeFast = await this.getActiveFast(userId);
    if (activeFast) {
      throw new AppError(400, 'User already has an active fast');
    }

    // Calculate target end time based on protocol
    const startTime = new Date();
    const targetEndTime = this.calculateTargetEndTime(startTime, protocolType);

    const fastData = {
      userId,
      protocolType,
      startTime,
      targetEndTime,
      status: 'active' as const,
      createdAt: startTime,
      updatedAt: startTime,
    };

    // Validate fast data
    FastSessionSchema.omit({ id: true }).parse(fastData);

    // Create fast session
    const fast = await this.create(fastData);

    // Cache the active fast
    await cacheSet(`active_fast:${userId}`, fast, 86400); // Cache for 24 hours

    return fast;
  }

  async stopFast(userId: string, mood?: FastSession['mood']): Promise<FastSession> {
    const activeFast = await this.getActiveFast(userId);
    if (!activeFast) {
      throw new AppError(404, 'No active fast found');
    }

    const endTime = new Date();
    const updateData = {
      endTime,
      status: 'completed' as const,
      mood,
      updatedAt: endTime,
    };

    const updatedFast = await this.update(activeFast.id, updateData);
    await cacheDelete(`active_fast:${userId}`);

    return updatedFast;
  }

  async getActiveFast(userId: string): Promise<FastSession | null> {
    const cacheKey = `active_fast:${userId}`;
    const cachedFast = await cacheGet<FastSession>(cacheKey);

    if (cachedFast) {
      return cachedFast;
    }

    const [activeFast] = await this.query([
      ['userId', '==', userId],
      ['status', '==', 'active'],
    ]);

    if (activeFast) {
      await cacheSet(cacheKey, activeFast, 86400); // Cache for 24 hours
    }

    return activeFast || null;
  }

  async getFastHistory(
    userId: string,
    limit = 10,
    startDate?: Date
  ): Promise<FastSession[]> {
    const conditions: Array<[string, FirebaseFirestore.WhereFilterOp, any]> = [
      ['userId', '==', userId],
    ];

    if (startDate) {
      conditions.push(['startTime', '>=', startDate]);
    }

    return this.query(conditions, { field: 'startTime', direction: 'desc' }, limit);
  }

  private calculateTargetEndTime(
    startTime: Date,
    protocolType: FastSession['protocolType']
  ): Date {
    const targetEndTime = new Date(startTime);
    
    switch (protocolType) {
      case '12:12':
        targetEndTime.setHours(targetEndTime.getHours() + 12);
        break;
      case '14:10':
        targetEndTime.setHours(targetEndTime.getHours() + 14);
        break;
      case '16:8':
        targetEndTime.setHours(targetEndTime.getHours() + 16);
        break;
      case '18:6':
        targetEndTime.setHours(targetEndTime.getHours() + 18);
        break;
      case '20:4':
        targetEndTime.setHours(targetEndTime.getHours() + 20);
        break;
      case 'OMAD':
        targetEndTime.setHours(targetEndTime.getHours() + 23);
        break;
      case '5:2':
        // For 5:2, we'll set a 24-hour fasting period
        targetEndTime.setHours(targetEndTime.getHours() + 24);
        break;
      default:
        throw new AppError(400, 'Invalid protocol type');
    }

    return targetEndTime;
  }
}
