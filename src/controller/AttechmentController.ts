// src/controller/AttachmentController.ts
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
      // Get user ID from authenticated user
      // Assuming your JWT middleware adds user info to req.user
      const userId = this.getUserIdFromRequest(req);
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { taskId } = req.params;
      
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
      const userId = this.getUserIdFromRequest(req);
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { taskId } = req.params;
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
      const userId = this.getUserIdFromRequest(req);
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { taskId, attachmentId } = req.params;
      const result = await this.attachmentService.deleteAttachment(taskId, userId, attachmentId);
      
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
      const userId = this.getUserIdFromRequest(req);
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { taskId, attachmentId } = req.params;
      const result = await this.attachmentService.getAttachmentStream(taskId, userId, attachmentId);
      
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message,
        });
      }

      // If using Cloudinary, redirect to the URL
      if (result.attachment?.cloudinaryUrl) {
        return res.redirect(result.attachment.cloudinaryUrl);
      }

      // If local file stream
      if (result.stream && result.attachment) {
        res.setHeader('Content-Type', result.attachment.mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${result.attachment.originalName}"`);
        res.setHeader('Content-Length', result.attachment.size);
        result.stream.pipe(res);
        return;
      }

      // Fallback
      res.status(404).json({
        success: false,
        message: 'Attachment not available for download',
      });
    } catch (error) {
      console.error('Controller download attachment error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  getUrl = async (req: Request, res: Response) => {
    try {
      const userId = this.getUserIdFromRequest(req);
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { taskId, attachmentId } = req.params;
      const result = await this.attachmentService.getAttachmentUrl(taskId, userId, attachmentId);
      
      const status = result.success ? 200 : 404;
      res.status(status).json(result);
    } catch (error) {
      console.error('Controller get attachment URL error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };

  // Helper method to extract user ID from request
  private getUserIdFromRequest(req: Request): string | null {
    // Try different possible locations for user ID
    if (req.user) {
      // Check various possible property names
      if (typeof req.user === 'string') {
        return req.user;
      }
      if (typeof req.user === 'object') {
        return (
          (req.user as any).id ||
          (req.user as any).userId ||
          (req.user as any)._id?.toString() ||
          (req.user as any).user_id
        );
      }
    }
    
    // Check Authorization header or JWT token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // You might need to decode JWT here if not done by middleware
      // For now, return null and let the service handle it
    }
    
    return null;
  }
}