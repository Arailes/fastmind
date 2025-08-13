import app from '../src/app';
import { setupTestApp, mockUser } from './helpers';
import { UserService } from '../src/services/user.service';

describe('User Routes', () => {
  const { api, mockAuthToken } = setupTestApp(app);
  const userService = UserService.getInstance();

  describe('POST /users/signup', () => {
    it('should create a new user', async () => {
      jest.spyOn(userService, 'createUser').mockResolvedValueOnce(mockUser);

      const response = await api
        .post('/users/signup')
        .send({
          name: mockUser.name,
          email: mockUser.email,
          age: mockUser.age,
          gender: mockUser.gender,
          height: mockUser.height,
          weight: mockUser.weight,
          goal: mockUser.goal,
          level: mockUser.level,
          preferredLocale: mockUser.preferredLocale,
          timezone: mockUser.timezone,
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(expect.objectContaining({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      }));
    });

    it('should return 400 for invalid user data', async () => {
      const response = await api
        .post('/users/signup')
        .send({
          name: 'Test',
          email: 'invalid-email',
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /users/:id/profile', () => {
    it('should return user profile for authenticated user', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(userService, 'getUserProfile').mockResolvedValueOnce(mockUser);

      const response = await api
        .get(`/users/${mockUser.id}/profile`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expect.objectContaining({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      }));
    });

    it('should return 403 when accessing different user profile', async () => {
      const token = await mockAuthToken('different-user-id');

      const response = await api
        .get(`/users/${mockUser.id}/profile`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
    });

    it('should return 401 without authentication', async () => {
      const response = await api.get(`/users/${mockUser.id}/profile`);

      expect(response.status).toBe(401);
    });
  });

  describe('PATCH /users/:id/profile', () => {
    it('should update user profile for authenticated user', async () => {
      const token = await mockAuthToken(mockUser.id);
      const updateData = { weight: 75 };
      jest.spyOn(userService, 'updateUserProfile').mockResolvedValueOnce({
        ...mockUser,
        ...updateData,
      });

      const response = await api
        .patch(`/users/${mockUser.id}/profile`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.weight).toBe(updateData.weight);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user account for authenticated user', async () => {
      const token = await mockAuthToken(mockUser.id);
      jest.spyOn(userService, 'deleteUser').mockResolvedValueOnce();

      const response = await api
        .delete(`/users/${mockUser.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);
    });
  });
});
