import { Repository, ObjectId } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoTask } from '../entities/Task';

export class TaskRepository {
  private repository: Repository<TodoTask>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoTask);
  }

  async create(taskData: Partial<TodoTask>): Promise<TodoTask> {
    const task = this.repository.create(taskData);
    return await this.repository.save(task);
  }

  async findByUser(userId: string, filters?: any): Promise<TodoTask[]> {
    const where: any = { userId: userId };
    
    // Apply filters for MongoDB
    if (filters) {
      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }
      if (filters.priority) {
        where.priority = filters.priority;
      }
      if (filters.isCompleted !== undefined) {
        where.isCompleted = filters.isCompleted;
      }
      if (filters.isArchived !== undefined) {
        where.isArchived = filters.isArchived;
      }
      if (filters.dueDateFrom && filters.dueDateTo) {
        where.dueDate = {
          $gte: new Date(filters.dueDateFrom),
          $lte: new Date(filters.dueDateTo)
        };
      } else if (filters.dueDateFrom) {
        where.dueDate = { $gte: new Date(filters.dueDateFrom) };
      } else if (filters.dueDateTo) {
        where.dueDate = { $lte: new Date(filters.dueDateTo) };
      }
      if (filters.search) {
        where.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } }
        ];
      }
    }

    return await this.repository.find({
      where,
      order: { 
        position: 'ASC',
        dueDate: 'ASC',
        createdAt: 'DESC' 
      }
    });
  }

  async findById(id: string, userId: string): Promise<TodoTask | null> {
    return await this.repository.findOne({
      where: { 
        _id: new ObjectId(id),
        userId: userId 
      }
    });
  }

  async update(id: string, userId: string, taskData: Partial<TodoTask>): Promise<TodoTask | null> {
    const task = await this.findById(id, userId);
    if (!task) return null;
    
    Object.assign(task, taskData);
    return await this.repository.save(task);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({
      _id: new ObjectId(id),
      userId: userId
    });
    return result.affected ? result.affected > 0 : false;
  }

  async markComplete(id: string, userId: string): Promise<TodoTask | null> {
    return await this.update(id, userId, {
      isCompleted: true,
      completedAt: new Date()
    });
  }

  async markIncomplete(id: string, userId: string): Promise<TodoTask | null> {
    return await this.update(id, userId, {
      isCompleted: false,
      completedAt: null
    });
  }

  async toggleArchive(id: string, userId: string): Promise<TodoTask | null> {
    const task = await this.findById(id, userId);
    if (!task) return null;
    
    return await this.update(id, userId, {
      isArchived: !task.isArchived
    });
  }

  async updatePosition(id: string, userId: string, position: number): Promise<TodoTask | null> {
    return await this.update(id, userId, { position });
  }
}