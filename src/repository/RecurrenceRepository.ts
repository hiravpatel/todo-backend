import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TaskRecurrence } from '../entities/Recurrence';

export class RecurrenceRepository {
  private repository: Repository<TaskRecurrence>;

  constructor() {
    this.repository = AppDataSource.getRepository(TaskRecurrence);
  }

  async create(recurrenceData: Partial<TaskRecurrence>): Promise<TaskRecurrence> {
    const recurrence = this.repository.create(recurrenceData);
    return await this.repository.save(recurrence);
  }

  async findByTask(taskId: string, userId: string): Promise<TaskRecurrence[]> {
    return await this.repository.find({
      where: { task: { id: taskId, user: { id: userId } } },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<TaskRecurrence | null> {
    return await this.repository.findOne({
      where: { id, task: { user: { id: userId } } },
      relations: ['task'],
    });
  }

  async update(id: string, userId: string, recurrenceData: Partial<TaskRecurrence>): Promise<TaskRecurrence | null> {
    await this.repository.update(
      { id, task: { user: { id: userId } } },
      recurrenceData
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
}