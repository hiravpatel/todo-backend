import { Request, Response } from 'express';
import * as fs from 'fs';
import { AttachmentService } from '../service/AttachmentService';

export class AttachmentController {
  private attachmentService: AttachmentService;

  constructor() {
    this.attachmentService = new AttachmentService();
  }

  upload = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { taskId } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded',
        });
      }

      const result = await this.attachmentService.uploadAttachment(taskId, userId, req.file);
      
      const status = result.success ? 201 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller upload attachment error:', error);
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

      const result = await this.attachmentService.getTaskAttachments(taskId, userId);
      
      const status = result.success ? 200 : 400;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get attachments error:', error);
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

      const result = await this.attachmentService.deleteAttachment(id, userId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller delete attachment error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  download = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const result = await this.attachmentService.getAttachmentStream(id, userId);
      
      if (!result.success || !result.stream || !result.attachment) {
        return res.status(404).json({
          success: false,
          message: result.message,
        });
      }

      res.setHeader('Content-Type', result.attachment.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${result.attachment.originalName}"`);
      res.setHeader('Content-Length', result.attachment.size);

      result.stream.pipe(res);
    } catch (error) {
      console.error('Controller download attachment error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
}