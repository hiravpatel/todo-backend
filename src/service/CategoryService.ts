import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';
import { TodoCategory } from '../entities/Category';
import { CategoryRepository } from '../repository/CategoryRepository';
import { TypeORMHelper } from '../utils/typeorm.helper';

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  async createCategory(userId: string, categoryData: CreateCategoryDto): Promise<{
    success: boolean;
    message: string;
    category?: TodoCategory;
  }> {
    try {
      // Create category with just userId, not user object
      const category = await this.categoryRepository.create({
        ...categoryData,
        userId: userId, // Just pass userId as string
      });

      return {
        success: true,
        message: 'Category created successfully',
        category,
      };
    } catch (error) {
      console.error('Create category error:', error);
      return {
        success: false,
        message: 'Failed to create category',
      };
    }
  }



  async getUserCategories(userId: string): Promise<{
    success: boolean;
    message: string;
    categories?: TodoCategory[];
    count?: number;
  }> {
    try {
      const categories = await this.categoryRepository.findByUser(userId);
      const count = await this.categoryRepository.countUserCategories(userId);

      return {
        success: true,
        message: 'Categories retrieved successfully',
        categories,
        count,
      };
    } catch (error) {
      console.error('Get categories error:', error);
      return {
        success: false,
        message: 'Failed to retrieve categories',
      };
    }
  }

  async getCategory(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
    category?: TodoCategory;
  }> {
    try {
      const category = await this.categoryRepository.findById(id, userId);
      
      if (!category) {
        return {
          success: false,
          message: 'Category not found',
        };
      }

      return {
        success: true,
        message: 'Category retrieved successfully',
        category,
      };
    } catch (error) {
      console.error('Get category error:', error);
      return {
        success: false,
        message: 'Failed to retrieve category',
      };
    }
  }

  async updateCategory(id: string, userId: string, categoryData: UpdateCategoryDto): Promise<{
    success: boolean;
    message: string;
    category?: TodoCategory;
  }> {
    try {
      const category = await this.categoryRepository.update(id, userId, categoryData);
      
      if (!category) {
        return {
          success: false,
          message: 'Category not found',
        };
      }

      return {
        success: true,
        message: 'Category updated successfully',
        category,
      };
    } catch (error) {
      console.error('Update category error:', error);
      return {
        success: false,
        message: 'Failed to update category',
      };
    }
  }

  async deleteCategory(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const deleted = await this.categoryRepository.delete(id, userId);
      
      if (!deleted) {
        return {
          success: false,
          message: 'Category not found',
        };
      }

      return {
        success: true,
        message: 'Category deleted successfully',
      };
    } catch (error) {
      console.error('Delete category error:', error);
      return {
        success: false,
        message: 'Failed to delete category',
      };
    }
  }
}