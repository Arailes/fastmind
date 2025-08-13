import app from '../src/app';
import { setupTestApp, mockUser } from './helpers';
import { RecommendationService } from '../src/services/recommendation.service';
import { AIProxyService } from '../src/services/ai.service';

describe('Recommendation Routes', () => {
  const { api, mockAuthToken } = setupTestApp(app);
  const recommendationService = RecommendationService.getInstance();
  const aiService = AIProxyService.getInstance();

  const mockRecommendation = {
    id: 'test-recommendation-id',
    userId: mockUser.id,
    type: 'recipe',
    content: {
      title: 'Healthy Breakfast',
      description: 'A nutritious breakfast to break your fast',
      locale: 'en-US',
      metadata: {},
    },
    context: {
      userGoal: 'weight_loss',
      userLevel: 'beginner',
      timeOfDay: 'morning',
      currentStreak: 5,
    },
    createdAt: new Date(),
  };

  describe('GET /recommendations', () => {
    it('should return recommendations for user', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(recommendationService, 'getRecommendations').mockResolvedValueOnce([
        mockRecommendation,
      ]);

      const response = await api
        .get('/recommendations')
        .set('Authorization', `Bearer ${token}`)
        .query({
          type: 'recipe',
          locale: 'en-US',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toEqual(expect.objectContaining({
        id: mockRecommendation.id,
        type: mockRecommendation.type,
      }));
    });

    it('should return 400 for missing query parameters', async () => {
      const token = await mockAuthToken(mockUser.id);

      const response = await api
        .get('/recommendations')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });
  });

  describe('POST /recommendations/generate', () => {
    it('should generate and store AI recommendation', async () => {
      const token = await mockAuthToken(mockUser.id);
      const aiResponse = {
        title: 'AI Generated Recipe',
        description: 'A perfect meal for breaking your fast',
        locale: 'en-US',
        metadata: {},
      };

      jest.spyOn(aiService, 'generateRecommendation').mockResolvedValueOnce(aiResponse);
      jest.spyOn(recommendationService, 'createRecommendation').mockResolvedValueOnce({
        ...mockRecommendation,
        content: aiResponse,
      });

      const response = await api
        .post('/recommendations/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          type: 'recipe',
          context: {
            userGoal: 'weight_loss',
            userLevel: 'beginner',
            timeOfDay: 'morning',
            currentStreak: 5,
          },
        });

      expect(response.status).toBe(201);
      expect(response.body.content).toEqual(aiResponse);
    });

    it('should return 400 for missing parameters', async () => {
      const token = await mockAuthToken(mockUser.id);

      const response = await api
        .post('/recommendations/generate')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe('POST /recommendations', () => {
    it('should create a custom recommendation', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(recommendationService, 'createRecommendation').mockResolvedValueOnce(
        mockRecommendation
      );

      const response = await api
        .post('/recommendations')
        .set('Authorization', `Bearer ${token}`)
        .send({
          type: mockRecommendation.type,
          content: mockRecommendation.content,
          context: mockRecommendation.context,
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(expect.objectContaining({
        id: mockRecommendation.id,
        type: mockRecommendation.type,
      }));
    });

    it('should validate recommendation data', async () => {
      const token = await mockAuthToken(mockUser.id);

      const response = await api
        .post('/recommendations')
        .set('Authorization', `Bearer ${token}`)
        .send({
          type: 'invalid-type',
          content: {},
        });

      expect(response.status).toBe(400);
    });
  });
});
