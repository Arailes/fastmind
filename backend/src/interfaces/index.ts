export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User extends BaseEntity {
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  height: number;
  weight: number;
  goal: 'weight_loss' | 'energy' | 'focus' | 'metabolic_health';
  level: 'beginner' | 'intermediate' | 'advanced';
  preferredLocale: string;
  timezone: string;
  isPremium: boolean;
}

export interface FastSession extends BaseEntity {
  userId: string;
  protocolType: '12:12' | '14:10' | '16:8' | '18:6' | '20:4' | 'OMAD' | '5:2';
  startTime: Date;
  endTime?: Date;
  targetEndTime: Date;
  status: 'active' | 'completed' | 'interrupted';
  notes?: string;
  mood?: 'great' | 'good' | 'neutral' | 'difficult' | 'very_difficult';
}

export interface RecommendationContent {
  title: string;
  description: string;
  locale: string;
  metadata: Record<string, any>;
}

export interface RecommendationContext {
  userGoal: string;
  userLevel: string;
  timeOfDay: string;
  currentStreak?: number;
}

export interface Recommendation extends BaseEntity {
  userId: string;
  type: 'recipe' | 'motivation' | 'protocol_adjustment' | 'hydration';
  content: RecommendationContent;
  context?: RecommendationContext;
  expiresAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
