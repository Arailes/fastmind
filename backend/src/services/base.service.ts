import { firestore } from '../utils/firebase';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { BaseEntity } from '../interfaces';
import { QueryDocumentSnapshot } from 'firebase-admin/firestore';

export class BaseService<T extends BaseEntity> {
  protected collection: FirebaseFirestore.CollectionReference;

  constructor(collectionName: string) {
    this.collection = firestore.collection(collectionName);
  }

  protected async create(data: Omit<T, keyof BaseEntity>): Promise<T> {
    try {
      const timestamp = new Date();
      const docRef = await this.collection.add({
        ...data,
        createdAt: timestamp,
        updatedAt: timestamp,
      });

      const doc = await docRef.get();
      if (!doc.exists) {
        throw new AppError(500, 'Document was not created properly');
      }

      return this.documentToEntity(doc);
    } catch (error) {
      logger.error('Error creating document:', error);
      throw new AppError(500, `Error creating document: ${error.message}`);
    }
  }

  protected async get(id: string): Promise<T | null> {
    try {
      const doc = await this.collection.doc(id).get();

      if (!doc.exists) {
        return null;
      }

      return this.documentToEntity(doc);
    } catch (error) {
      logger.error('Error getting document:', error);
      throw new AppError(500, `Error getting document: ${error.message}`);
    }
  }

  protected async update(id: string, data: Partial<Omit<T, keyof BaseEntity>>): Promise<T> {
    try {
      const docRef = this.collection.doc(id);
      const doc = await docRef.get();

      if (!doc.exists) {
        throw new AppError(404, 'Document not found');
      }

      await docRef.update({
        ...data,
        updatedAt: new Date(),
      });

      const updatedDoc = await docRef.get();
      return this.documentToEntity(updatedDoc);
    } catch (error) {
      logger.error('Error updating document:', error);
      throw new AppError(
        error instanceof AppError ? error.statusCode : 500,
        `Error updating document: ${error.message}`
      );
    }
  }

  protected async delete(id: string): Promise<void> {
    try {
      const docRef = this.collection.doc(id);
      const doc = await docRef.get();

      if (!doc.exists) {
        throw new AppError(404, 'Document not found');
      }

      await docRef.delete();
    } catch (error) {
      logger.error('Error deleting document:', error);
      throw new AppError(
        error instanceof AppError ? error.statusCode : 500,
        `Error deleting document: ${error.message}`
      );
    }
  }

  protected async list(
    filters?: Partial<T>,
    limit?: number,
    startAfter?: string
  ): Promise<{ items: T[]; lastDoc: string | null }> {
    try {
      let query = this.collection.orderBy('createdAt', 'desc') as FirebaseFirestore.Query;

      if (filters) {
        Object.entries(filters).forEach(([field, value]) => {
          if (value !== undefined) {
            query = query.where(field, '==', value);
          }
        });
      }

      if (startAfter) {
        const startAfterDoc = await this.collection.doc(startAfter).get();
        if (startAfterDoc.exists) {
          query = query.startAfter(startAfterDoc);
        }
      }

      if (limit) {
        query = query.limit(limit);
      }

      const snapshot = await query.get();
      const items = snapshot.docs.map(doc => this.documentToEntity(doc));
      const lastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1].id : null;

      return { items, lastDoc };
    } catch (error) {
      logger.error('Error listing documents:', error);
      throw new AppError(500, `Error listing documents: ${error.message}`);
    }
  }

  private documentToEntity(doc: QueryDocumentSnapshot): T {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as T;
  }
}

      const doc = await docRef.get();
      return { id: doc.id, ...doc.data() } as T;
    } catch (error) {
      logger.error('Error updating document:', error);
      throw new AppError(500, 'Error updating document');
    }
  }

  protected async delete(id: string): Promise<void> {
    try {
      await this.collection.doc(id).delete();
    } catch (error) {
      logger.error('Error deleting document:', error);
      throw new AppError(500, 'Error deleting document');
    }
  }

  protected async query(
    conditions: Array<[string, FirebaseFirestore.WhereFilterOp, any]>,
    orderBy?: { field: string; direction: 'asc' | 'desc' },
    limit?: number
  ): Promise<T[]> {
    try {
      let query: FirebaseFirestore.Query = this.collection;

      conditions.forEach(([field, op, value]) => {
        query = query.where(field, op, value);
      });

      if (orderBy) {
        query = query.orderBy(orderBy.field, orderBy.direction);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const snapshot = await query.get();
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
    } catch (error) {
      logger.error('Error querying documents:', error);
      throw new AppError(500, 'Error querying documents');
    }
  }
}
