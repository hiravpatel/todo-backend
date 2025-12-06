import { Repository, Between, Like } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoTask } from '../entities/Task';
import { TaskFilterDto } from '../dto/task.dto';

export class TaskRepository {
  private repository: Repository<TodoTask>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoTask);
  }

  async create(taskData: Partial<TodoTask>): Promise<TodoTask> {
    // simple-array handles conversion automatically
    const task = this.repository.create(taskData);
    return await this.repository.save(task);
  }

  async findByUser(userId: string, filters?: TaskFilterDto): Promise<TodoTask[]> {
    const query = this.repository.createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.subtasks', 'subtasks')
      .leftJoinAndSelect('task.user', 'user')
      .where('user.id = :userId', { userId });

    if (filters) {
      if (filters.categoryId) {
        query.andWhere('task.categoryId = :categoryId', { categoryId: filters.categoryId });
      }
      if (filters.priority) {
        query.andWhere('task.priority = :priority', { priority: filters.priority });
      }
      if (filters.isCompleted !== undefined) {
        query.andWhere('task.isCompleted = :isCompleted', { isCompleted: filters.isCompleted });
      }
      if (filters.isArchived !== undefined) {
        query.andWhere('task.isArchived = :isArchived', { isArchived: filters.isArchived });
      }
      if (filters.startDate && filters.endDate) {
        query.andWhere('task.dueDate BETWEEN :startDate AND :endDate', {
          startDate: filters.startDate,
          endDate: filters.endDate,
        });
      }
      if (filters.search) {
        query.andWhere('(task.title LIKE :search OR task.description LIKE :search)', {
          search: `%${filters.search}%`,
        });
      }
    }

    return await query
      .orderBy('task.position', 'ASC')
      .addOrderBy('task.dueDate', 'ASC')
      .addOrderBy('task.createdAt', 'DESC')
      .getMany();
  }

  async findById(id: string, userId: string): Promise<TodoTask | null> {
    return await this.repository.findOne({
      where: { id, user: { id: userId } },
      relations: ['category', 'subtasks', 'attachments', 'recurrences', 'user'],
    });
  }

  async update(id: string, userId: string, taskData: Partial<TodoTask>): Promise<TodoTask | null> {
    await this.repository.update({ id, user: { id: userId } }, taskData);
    return await this.findById(id, userId);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({ id, user: { id: userId } });
    return result.affected ? result.affected > 0 : false;
  }

  async markComplete(id: string, userId: string): Promise<TodoTask | null> {
    await this.repository.update(
      { id, user: { id: userId } },
      { isCompleted: true, completedAt: new Date() }
    );
    return await this.findById(id, userId);
  }

  async toggleArchive(id: string, userId: string): Promise<TodoTask | null> {
    const task = await this.findById(id, userId);
    if (!task) return null;

    await this.repository.update(
      { id, user: { id: userId } },
      { isArchived: !task.isArchived }
    );
    return await this.findById(id, userId);
  }

  async updatePosition(id: string, userId: string, position: number): Promise<TodoTask | null> {
    await this.repository.update(
      { id, user: { id: userId } },
      { position }
    );
    return await this.findById(id, userId);
  }
}