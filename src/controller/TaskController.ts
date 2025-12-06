import { Request, Response } from 'express';
import { TaskService } from '../service/TaskService';

export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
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

      const result = await this.taskService.createTask(userId, req.body);
      
      const status = result.success ? 201 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller create task error:', error);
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

      const filters = {
        categoryId: req.query.categoryId as string,
        priority: req.query.priority as string,
        isCompleted: req.query.isCompleted ? req.query.isCompleted === 'true' : undefined,
        isArchived: req.query.isArchived ? req.query.isArchived === 'true' : undefined,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
        search: req.query.search as string,
      };

      const result = await this.taskService.getUserTasks(userId, filters);
      
      const status = result.success ? 200 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get tasks error:', error);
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

      const result = await this.taskService.getTask(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get task error:', error);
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

      const result = await this.taskService.updateTask(id, userId, req.body);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller update task error:', error);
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

      const result = await this.taskService.deleteTask(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller delete task error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  markComplete = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.taskService.markTaskComplete(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller mark task complete error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  toggleArchive = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.taskService.toggleTaskArchive(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller toggle task archive error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
}