import * as admin from 'firebase-admin';
import { logger } from './logger';

export function setupFirebase(): void {
  try {
    if (admin.apps.length === 0) {
      // Check for required environment variables
      const requiredEnvVars = [
        'FIREBASE_PROJECT_ID',
        'FIREBASE_CLIENT_EMAIL',
        'FIREBASE_PRIVATE_KEY'
      ];

      const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
      
      if (missingVars.length > 0) {
        throw new Error(`Missing required Firebase environment variables: ${missingVars.join(', ')}`);
      }

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        databaseURL: `https://${process.env.FIREBASE_PROJECT_ID}.firebaseio.com`
      });

      // Initialize Firestore settings
      const db = admin.firestore();
      db.settings({
        ignoreUndefinedProperties: true,
        timestampsInSnapshots: true
      });

      logger.info('Firebase Admin SDK initialized successfully');
    }
  } catch (error) {
    logger.error('Error initializing Firebase Admin SDK:', error);
    if (process.env.NODE_ENV === 'production') {
      throw error;
    } else {
      logger.warn('Failed to initialize Firebase. Check your environment variables.');
    }
  }
}

// Export Firebase services
export const auth = admin.auth();
export const firestore = admin.firestore();
export const storage = admin.storage();

// Helper functions for common operations
export async function verifyIdToken(idToken: string) {
  try {
    return await auth.verifyIdToken(idToken);
  } catch (error) {
    logger.error('Error verifying Firebase ID token:', error);
    throw error;
  }
}

export async function getUserById(uid: string) {
  try {
    return await auth.getUser(uid);
  } catch (error) {
    logger.error(`Error getting user with ID ${uid}:`, error);
    throw error;
  }
}
