import { Request, Response } from 'express';
import { RecurrenceService } from '../service/RecurrenceService';

export class RecurrenceController {
  private recurrenceService: RecurrenceService;

  constructor() {
    this.recurrenceService = new RecurrenceService();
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

      const result = await this.recurrenceService.createRecurrence(taskId, userId, req.body);
      
      const status = result.success ? 201 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller create recurrence error:', error);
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

      const result = await this.recurrenceService.getTaskRecurrences(taskId, userId);
      
      const status = result.success ? 200 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get recurrences error:', error);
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

      const result = await this.recurrenceService.updateRecurrence(id, userId, req.body);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller update recurrence error:', error);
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

      const result = await this.recurrenceService.deleteRecurrence(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller delete recurrence error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
}