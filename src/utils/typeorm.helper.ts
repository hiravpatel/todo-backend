import { User } from '../entities/User';
import { TodoTask } from '../entities/Task';
import { TodoCategory } from '../entities/Category';

/**
 * Helper utility to create TypeORM relationship references
 * TypeORM accepts objects with just the ID for ManyToOne relationships
 */
export class TypeORMHelper {
  // Type assertion helpers for TypeORM relationships
  static getUserReference(userId: string): User {
    return { id: userId } as User;
  }

  static getTaskReference(taskId: string): TodoTask {
    return { id: taskId } as TodoTask;
  }

  static getCategoryReference(categoryId: string): TodoCategory {
    return { id: categoryId } as TodoCategory;
  }

  // Alternative: Using type casting inline
  static castToEntity<T extends { id: string }>(id: string): T {
    return { id } as T;
  }
}