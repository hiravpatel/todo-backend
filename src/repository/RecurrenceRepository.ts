// src/repository/RecurrenceRepository.ts
import { Repository, ObjectId } from 'typeorm';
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
    // First verify task belongs to user, then find recurrences
    // This depends on your task repository implementation
    return await this.repository.find({
      where: { taskId: taskId }
    });
  }

  async findById(id: string, userId: string): Promise<TaskRecurrence | null> {
    const recurrence = await this.repository.findOne({
      where: { _id: new ObjectId(id) }
    });

    if (!recurrence) return null;

    // Verify the associated task belongs to user
    // You'll need to check this separately
    return recurrence;
  }

  async update(id: string, userId: string, updateData: Partial<TaskRecurrence>): Promise<TaskRecurrence | null> {
    // Similar pattern - find and verify ownership first
    const recurrence = await this.findById(id, userId);
    if (!recurrence) return null;

    Object.assign(recurrence, updateData);
    return await this.repository.save(recurrence);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const recurrence = await this.findById(id, userId);
    if (!recurrence) return false;

    const result = await this.repository.delete({
      _id: new ObjectId(id)
    });
    return result.affected ? result.affected > 0 : false;
  }
}