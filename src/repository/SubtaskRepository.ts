import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoSubtask } from '../entities/Subtask';
import { TodoTask } from '../entities/Task';

export class SubtaskRepository {
  private repository: Repository<TodoSubtask>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoSubtask);
  }

  async create(subtaskData: Partial<TodoSubtask>): Promise<TodoSubtask> {
    // If task is provided as { id: taskId }, convert it to proper format
    if (subtaskData.task && typeof subtaskData.task === 'object' && 'id' in subtaskData.task) {
      subtaskData.task = { id: subtaskData.task.id } as TodoTask;
    }
    
    const subtask = this.repository.create(subtaskData);
    return await this.repository.save(subtask);
  }


  async findByTask(taskId: string, userId: string): Promise<TodoSubtask[]> {
    return await this.repository.find({
      where: { task: { id: taskId, user: { id: userId } } },
      order: { position: 'ASC', createdAt: 'ASC' },
    });
  }

  async findById(id: string, userId: string): Promise<TodoSubtask | null> {
    return await this.repository.findOne({
      where: { id, task: { user: { id: userId } } },
      relations: ['task'],
    });
  }

  async update(id: string, userId: string, subtaskData: Partial<TodoSubtask>): Promise<TodoSubtask | null> {
    await this.repository.update(
      { id, task: { user: { id: userId } } },
      subtaskData
    );
    return await this.findById(id, userId);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({
      id,
      task: { user: { id: userId } },
    });
    return result.affected ? result.affected > 0 : false;
  }

  async markComplete(id: string, userId: string): Promise<TodoSubtask | null> {
    await this.repository.update(
      { id, task: { user: { id: userId } } },
      { isCompleted: true, completedAt: new Date() }
    );
    return await this.findById(id, userId);
  }
}