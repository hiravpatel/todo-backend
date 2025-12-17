import { Repository, ObjectId } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoSubtask } from '../entities/Subtask';

export class SubtaskRepository {
  private repository: Repository<TodoSubtask>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoSubtask);
  }

  async create(subtaskData: Partial<TodoSubtask>): Promise<TodoSubtask> {
    // Remove task object if present (MongoDB uses taskId string)
    const data = { ...subtaskData };
    delete (data as any).task; // Remove task object reference
    
    const subtask = this.repository.create(data);
    return await this.repository.save(subtask);
  }

  async findByTask(taskId: string, userId: string): Promise<TodoSubtask[]> {
    return await this.repository.find({
      where: { 
        taskId: taskId,
        // If you're storing userId in subtask for verification
        // userId: userId
      },
      order: { position: 'ASC' }
    });
  }

  async findById(id: string, userId: string): Promise<TodoSubtask | null> {
    const subtask = await this.repository.findOne({
      where: { _id: new ObjectId(id) }
    });
    
    if (!subtask) return null;
    
    // Verify the task belongs to the user (optional)
    // You would need to check the task repository
    return subtask;
  }

  async update(id: string, userId: string, subtaskData: Partial<TodoSubtask>): Promise<TodoSubtask | null> {
    const subtask = await this.findById(id, userId);
    if (!subtask) return null;
    
    Object.assign(subtask, subtaskData);
    return await this.repository.save(subtask);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const subtask = await this.findById(id, userId);
    if (!subtask) return false;
    
    const result = await this.repository.delete({
      _id: new ObjectId(id)
    });
    return result.affected ? result.affected > 0 : false;
  }

  async markComplete(id: string, userId: string): Promise<TodoSubtask | null> {
    return await this.update(id, userId, {
      isCompleted: true,
      completedAt: new Date()
    });
  }
}