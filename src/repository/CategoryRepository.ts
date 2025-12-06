import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoCategory } from '../entities/Category';

export class CategoryRepository {
  private repository: Repository<TodoCategory>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoCategory);
  }

  async create(categoryData: Partial<TodoCategory>): Promise<TodoCategory> {
    const category = this.repository.create(categoryData);
    return await this.repository.save(category);
  }

  async findByUser(userId: string): Promise<TodoCategory[]> {
    return await this.repository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<TodoCategory | null> {
    return await this.repository.findOne({
      where: { id, user: { id: userId } },
      relations: ['tasks'],
    });
  }

  async update(id: string, userId: string, categoryData: Partial<TodoCategory>): Promise<TodoCategory | null> {
    await this.repository.update({ id, user: { id: userId } }, categoryData);
    return await this.findById(id, userId);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({ id, user: { id: userId } });
    return result.affected ? result.affected > 0 : false;
  }

  async countUserCategories(userId: string): Promise<number> {
    return await this.repository.count({
      where: { user: { id: userId } },
    });
  }
}