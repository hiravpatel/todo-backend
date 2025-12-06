import { Request, Response } from 'express';
import { CategoryService } from '../service/CategoryService';

export class CategoryController {
  private categoryService: CategoryService;

  constructor() {
    this.categoryService = new CategoryService();
  }

  create = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.categoryService.createCategory(userId, req.body);
      
      const status = result.success ? 201 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller create category error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  getAll = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.categoryService.getUserCategories(userId);
      
      const status = result.success ? 200 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get categories error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  getOne = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.categoryService.getCategory(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get category error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.categoryService.updateCategory(id, userId, req.body);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller update category error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.categoryService.deleteCategory(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller delete category error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
}