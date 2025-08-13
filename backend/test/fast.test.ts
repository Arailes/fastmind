import app from '../src/app';
import { setupTestApp, mockUser, mockFastSession } from './helpers';
import { FastService } from '../src/services/fast.service';

describe('Fast Routes', () => {
  const { api, mockAuthToken } = setupTestApp(app);
  const fastService = FastService.getInstance();

  describe('POST /fasts/start', () => {
    it('should start a new fast session', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(fastService, 'startFast').mockResolvedValueOnce(mockFastSession);

      const response = await api
        .post('/fasts/start')
        .set('Authorization', `Bearer ${token}`)
        .send({
          protocolType: '16:8',
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(expect.objectContaining({
        id: mockFastSession.id,
        userId: mockUser.id,
        protocolType: '16:8',
        status: 'active',
      }));
    });

    it('should return 400 for invalid protocol type', async () => {
      const token = await mockAuthToken(mockUser.id);

      const response = await api
        .post('/fasts/start')
        .set('Authorization', `Bearer ${token}`)
        .send({
          protocolType: 'invalid',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /fasts/stop', () => {
    it('should stop an active fast session', async () => {
      const token = await mockAuthToken(mockUser.id);
      const stoppedFast = {
        ...mockFastSession,
        status: 'completed',
        endTime: new Date(),
        mood: 'good',
      };
      jest.spyOn(fastService, 'stopFast').mockResolvedValueOnce(stoppedFast);

      const response = await api
        .post('/fasts/stop')
        .set('Authorization', `Bearer ${token}`)
        .send({
          mood: 'good',
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expect.objectContaining({
        id: stoppedFast.id,
        status: 'completed',
        mood: 'good',
      }));
    });
  });

  describe('GET /fasts/active', () => {
    it('should return active fast session', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(fastService, 'getActiveFast').mockResolvedValueOnce(mockFastSession);

      const response = await api
        .get('/fasts/active')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expect.objectContaining({
        id: mockFastSession.id,
        status: 'active',
      }));
    });

    it('should return 404 when no active fast exists', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(fastService, 'getActiveFast').mockResolvedValueOnce(null);

      const response = await api
        .get('/fasts/active')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
    });
  });

  describe('GET /fasts/history', () => {
    it('should return fast history', async () => {
      const token = await mockAuthToken(mockUser.id);
      const historyFasts = [
        { ...mockFastSession, status: 'completed' },
        { ...mockFastSession, id: 'another-fast', status: 'completed' },
      ];
      jest.spyOn(fastService, 'getFastHistory').mockResolvedValueOnce(historyFasts);

      const response = await api
        .get('/fasts/history')
        .set('Authorization', `Bearer ${token}`)
        .query({ limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toEqual(expect.objectContaining({
        status: 'completed',
      }));
    });

    it('should return 400 for invalid limit parameter', async () => {
      const token = await mockAuthToken(mockUser.id);

      const response = await api
        .get('/fasts/history')
        .set('Authorization', `Bearer ${token}`)
        .query({ limit: 'invalid' });

      expect(response.status).toBe(400);
    });
  });
});
