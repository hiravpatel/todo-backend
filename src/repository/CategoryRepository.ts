import { Repository, ObjectId } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TodoCategory } from '../entities/Category';

export class CategoryRepository {
  private repository: Repository<TodoCategory>;

  constructor() {
    this.repository = AppDataSource.getRepository(TodoCategory);
  }

  async create(categoryData: Partial<TodoCategory>): Promise<TodoCategory> {
    // Remove user object if present (MongoDB uses userId string)
    const data = { ...categoryData };
    delete (data as any).user; // Remove user object reference
    
    const category = this.repository.create(data);
    return await this.repository.save(category);
  }

  async findByUser(userId: string): Promise<TodoCategory[]> {
    return await this.repository.find({
      where: { userId: userId }, // Use userId string, not user object
      order: { createdAt: 'DESC' }
    });
  }

  async findById(id: string, userId: string): Promise<TodoCategory | null> {
    return await this.repository.findOne({
      where: { 
        _id: new ObjectId(id),
        userId: userId 
      }
    });
  }

  async update(id: string, userId: string, categoryData: Partial<TodoCategory>): Promise<TodoCategory | null> {
    const category = await this.findById(id, userId);
    if (!category) return null;
    
    Object.assign(category, categoryData);
    return await this.repository.save(category);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({
      _id: new ObjectId(id),
      userId: userId
    });
    return result.affected ? result.affected > 0 : false;
  }

  async countUserCategories(userId: string): Promise<number> {
    return await this.repository.count({
      where: { userId: userId }
    });
  }
}