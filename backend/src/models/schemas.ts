import { z } from 'zod';

const BaseEntitySchema = z.object({
  id: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const UserSchema = BaseEntitySchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  email: z.string().email('Invalid email format'),
  age: z.number().min(18, 'Must be at least 18 years old').max(120, 'Invalid age'),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
  height: z.number().positive('Height must be a positive number'),
  weight: z.number().positive('Weight must be a positive number'),
  goal: z.enum(['weight_loss', 'energy', 'focus', 'metabolic_health']),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  preferredLocale: z.string().min(2, 'Invalid locale format'),
  timezone: z.string().min(1, 'Timezone is required'),
  isPremium: z.boolean().default(false),
});

export const FastSessionSchema = BaseEntitySchema.extend({
  userId: z.string().min(1, 'User ID is required'),
  protocolType: z.enum(['12:12', '14:10', '16:8', '18:6', '20:4', 'OMAD', '5:2']),
  startTime: z.date(),
  endTime: z.date().optional(),
  targetEndTime: z.date(),
  status: z.enum(['active', 'completed', 'interrupted']),
  notes: z.string().optional(),
  mood: z.enum(['great', 'good', 'neutral', 'difficult', 'very_difficult']).optional(),
});

export const RecommendationContentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  locale: z.string().min(2, 'Invalid locale format'),
  metadata: z.record(z.any()),
});

export const RecommendationContextSchema = z.object({
  userGoal: z.string().min(1, 'User goal is required'),
  userLevel: z.string().min(1, 'User level is required'),
  timeOfDay: z.string().min(1, 'Time of day is required'),
  currentStreak: z.number().int().nonnegative().optional(),
});

export const RecommendationSchema = BaseEntitySchema.extend({
  userId: z.string().min(1, 'User ID is required'),
  type: z.enum(['recipe', 'motivation', 'protocol_adjustment', 'hydration']),
  content: RecommendationContentSchema,
  context: RecommendationContextSchema.optional(),
  expiresAt: z.date().optional(),
});

export const CreateUserSchema = UserSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateUserSchema = UserSchema.partial().omit({ id: true, createdAt: true, updatedAt: true });

export const CreateFastSessionSchema = FastSessionSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateFastSessionSchema = FastSessionSchema.partial().omit({ id: true, createdAt: true, updatedAt: true });

export const CreateRecommendationSchema = RecommendationSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateRecommendationSchema = RecommendationSchema.partial().omit({ id: true, createdAt: true, updatedAt: true });

export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type User = z.infer<typeof UserSchema>;

export type CreateFastSession = z.infer<typeof CreateFastSessionSchema>;
export type UpdateFastSession = z.infer<typeof UpdateFastSessionSchema>;
export type FastSession = z.infer<typeof FastSessionSchema>;

export type CreateRecommendation = z.infer<typeof CreateRecommendationSchema>;
export type UpdateRecommendation = z.infer<typeof UpdateRecommendationSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
    timeOfDay: z.string(),
    currentStreak: z.number(),
  }).optional(),
  createdAt: z.date(),
  expiresAt: z.date().optional(),
});

export type Recommendation = z.infer<typeof RecommendationSchema>;

export const PaymentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['subscription', 'one_time']),
  platform: z.enum(['stripe', 'apple', 'google', 'mercadopago', 'crypto']),
  amount: z.number(),
  currency: z.string(),
  status: z.enum(['pending', 'completed', 'failed', 'refunded']),
  metadata: z.record(z.any()),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Payment = z.infer<typeof PaymentSchema>;
