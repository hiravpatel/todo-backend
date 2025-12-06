import { Request, Response } from 'express';
import { SubtaskService } from '../service/SubtaskService';

export class SubtaskController {
  private subtaskService: SubtaskService;

  constructor() {
    this.subtaskService = new SubtaskService();
  }

  create = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { taskId } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.subtaskService.createSubtask(taskId, userId, req.body);
      
      const status = result.success ? 201 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller create subtask error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  getAll = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { taskId } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.subtaskService.getTaskSubtasks(taskId, userId);
      
      const status = result.success ? 200 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get subtasks error:', error);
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

      const result = await this.subtaskService.updateSubtask(id, userId, req.body);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller update subtask error:', error);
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

      const result = await this.subtaskService.deleteSubtask(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller delete subtask error:', error);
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

      const result = await this.subtaskService.markSubtaskComplete(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller mark subtask complete error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
}