import { Configuration, OpenAIApi } from 'openai';
import { cacheGet, cacheSet } from '../utils/redis';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export class AIProxyService {
  private static instance: AIProxyService;
  private openai: OpenAIApi;
  private vectorStore: any; // TODO: Implement proper Vector DB client

  private constructor() {
    const configuration = new Configuration({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.openai = new OpenAIApi(configuration);
  }

  public static getInstance(): AIProxyService {
    if (!AIProxyService.instance) {
      AIProxyService.instance = new AIProxyService();
    }
    return AIProxyService.instance;
  }

  async generateRecommendation(
    context: {
      userId: string;
      userGoal: string;
      userLevel: string;
      locale: string;
      timeOfDay: string;
      lastFastDuration?: number;
      currentStreak?: number;
    },
    type: 'recipe' | 'motivation' | 'protocol_adjustment' | 'hydration'
  ): Promise<any> {
    const cacheKey = `ai:recommendation:${context.userId}:${type}:${context.locale}`;
    const cachedResponse = await cacheGet(cacheKey);

    if (cachedResponse) {
      return cachedResponse;
    }

    try {
      // Construct the prompt based on the recommendation type and context
      const prompt = this.constructPrompt(type, context);

      const completion = await this.openai.createChatCompletion({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a fasting coach and nutrition expert.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const response = this.parseAIResponse(
        completion.data.choices[0].message?.content || '',
        type
      );

      // Cache the response for 24 hours
      await cacheSet(cacheKey, response, 86400);

      // Log AI usage for cost tracking
      await this.logAIUsage(context.userId, {
        type,
        tokensUsed: completion.data.usage?.total_tokens || 0,
        timestamp: new Date(),
      });

      return response;
    } catch (error) {
      logger.error('Error generating AI recommendation:', error);
      throw new AppError(500, 'Error generating recommendation');
    }
  }

  async generateEmbeddings(text: string): Promise<number[]> {
    try {
      const response = await this.openai.createEmbedding({
        model: 'text-embedding-ada-002',
        input: text,
      });

      return response.data.data[0].embedding;
    } catch (error) {
      logger.error('Error generating embeddings:', error);
      throw new AppError(500, 'Error generating embeddings');
    }
  }

  private constructPrompt(
    type: string,
    context: any
  ): string {
    const basePrompt = `Generate a ${type} recommendation for a ${context.userLevel} level faster with ${context.userGoal} as their goal. The user speaks ${context.locale} and it's currently ${context.timeOfDay} in their timezone.`;

    switch (type) {
      case 'recipe':
        return `${basePrompt} Suggest a culturally appropriate recipe for breaking their fast.`;
      case 'motivation':
        return `${basePrompt} ${
          context.currentStreak
            ? `They're on a ${context.currentStreak}-day streak.`
            : ''
        } Provide a motivational message.`;
      case 'protocol_adjustment':
        return `${basePrompt} ${
          context.lastFastDuration
            ? `Their last fast lasted ${context.lastFastDuration} hours.`
            : ''
        } Suggest protocol adjustments.`;
      case 'hydration':
        return `${basePrompt} Recommend appropriate hydration options during their fast.`;
      default:
        throw new AppError(400, 'Invalid recommendation type');
    }
  }

  private parseAIResponse(response: string, type: string): any {
    try {
      // Attempt to parse JSON if the response is in JSON format
      return JSON.parse(response);
    } catch {
      // If not JSON, return structured response based on type
      return {
        type,
        content: response.trim(),
        generated: true,
      };
    }
  }

  private async logAIUsage(
    userId: string,
    usage: { type: string; tokensUsed: number; timestamp: Date }
  ): Promise<void> {
    try {
      // Log usage to Firestore
      const userUsageRef = firestore
        .collection('ai_usage')
        .doc(userId);

      await userUsageRef.set(
        {
          totalTokens: firestore.FieldValue.increment(usage.tokensUsed),
          lastUsed: usage.timestamp,
          usageHistory: firestore.FieldValue.arrayUnion(usage),
        },
        { merge: true }
      );

      // Check usage limits
      const userUsage = await userUsageRef.get();
      const data = userUsage.data();

      if (data && data.totalTokens > 100000) {
        // Alert if user has used more than 100k tokens
        logger.warn(`High AI usage alert for user ${userId}: ${data.totalTokens} tokens`);
      }
    } catch (error) {
      logger.error('Error logging AI usage:', error);
    }
  }
}
