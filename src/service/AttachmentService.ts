// src/service/AttachmentService.ts
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { TaskRepository } from '../repository/TaskRepository';
import { TodoTask } from '../entities/Task';
import { CloudinaryService } from './CloudinaryService';

export class AttachmentService {
  private taskRepository: TaskRepository;
  private cloudinaryService: CloudinaryService;
  private useCloudinary: boolean;

  constructor() {
    this.taskRepository = new TaskRepository();
    this.cloudinaryService = new CloudinaryService();
    this.useCloudinary = !!process.env.CLOUDINARY_CLOUD_NAME;
    
    // Only create local upload directory if not using Cloudinary
    if (!this.useCloudinary) {
      const uploadDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
    }
  }

  async uploadAttachment(taskId: string, userId: string, file: Express.Multer.File): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      // Verify task exists and belongs to user
      const task = await this.taskRepository.findById(taskId, userId);
      if (!task) {
        return {
          success: false,
          message: 'Task not found',
        };
      }

      let attachment: any;
      
      if (this.useCloudinary) {
        // Upload to Cloudinary
        const cloudinaryResult = await this.cloudinaryService.uploadFile(file);
        
        if (!cloudinaryResult.success || !cloudinaryResult.data) {
          return {
            success: false,
            message: cloudinaryResult.message || 'Failed to upload to Cloudinary',
          };
        }

        // Generate thumbnail URL for images
        let thumbnailUrl = null;
        if (file.mimetype.startsWith('image/')) {
          thumbnailUrl = await this.cloudinaryService.generateThumbnailUrl(
            cloudinaryResult.data.public_id
          );
        }

        attachment = {
          filename: file.originalname,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          cloudinaryPublicId: cloudinaryResult.data.public_id,
          cloudinaryUrl: cloudinaryResult.data.secure_url,
          thumbnailUrl: thumbnailUrl,
          uploadedAt: new Date(),
        };
      } else {
        // Local file system upload (fallback)
        const fileExtension = path.extname(file.originalname);
        const uniqueSuffix = crypto.randomBytes(16).toString('hex');
        const filename = `${uniqueSuffix}${fileExtension}`;
        const filePath = path.join(process.cwd(), 'uploads', filename);

        // Save file locally
        fs.writeFileSync(filePath, file.buffer);

        attachment = {
          filename: filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: filePath,
          uploadedAt: new Date(),
        };
      }

      // Initialize attachments array if it doesn't exist
      if (!task.attachments) {
        task.attachments = [];
      }

      // Add attachment to task
      task.attachments.push(attachment);

      // Save the updated task
      const updatedTask = await this.taskRepository.update(taskId, userId, {
        attachments: task.attachments
      });

      return {
        success: true,
        message: 'Attachment uploaded successfully',
        task: updatedTask,
      };
    } catch (error) {
      console.error('Upload attachment error:', error);
      return {
        success: false,
        message: 'Failed to upload attachment',
      };
    }
  }

  async getTaskAttachments(taskId: string, userId: string): Promise<{
    success: boolean;
    message: string;
    attachments?: any[];
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task) {
        return {
          success: false,
          message: 'Task not found',
        };
      }

      return {
        success: true,
        message: 'Attachments retrieved successfully',
        attachments: task.attachments || [],
      };
    } catch (error) {
      console.error('Get attachments error:', error);
      return {
        success: false,
        message: 'Failed to retrieve attachments',
      };
    }
  }

  async deleteAttachment(taskId: string, userId: string, attachmentId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task || !task.attachments) {
        return {
          success: false,
          message: 'Task not found or no attachments',
        };
      }

      // Find the attachment
      const attachmentIndex = task.attachments.findIndex(
        (att: any) => att._id?.toString() === attachmentId || att.id === attachmentId
      );

      if (attachmentIndex === -1) {
        // Try to find by filename as alternative
        const altIndex = task.attachments.findIndex(
          (att: any) => att.filename === attachmentId
        );
        
        if (altIndex === -1) {
          return {
            success: false,
            message: 'Attachment not found',
          };
        }
      }

      const actualIndex = attachmentIndex !== -1 ? attachmentIndex : 
                         task.attachments.findIndex((att: any) => att.filename === attachmentId);
      const attachment = task.attachments[actualIndex];

      // Delete from storage (Cloudinary or local)
      if (this.useCloudinary && attachment.cloudinaryPublicId) {
        await this.cloudinaryService.deleteFile(attachment.cloudinaryPublicId);
      } else if (attachment.path && fs.existsSync(attachment.path)) {
        fs.unlinkSync(attachment.path);
      }

      // Remove attachment from array
      task.attachments.splice(actualIndex, 1);

      // Save the updated task
      await this.taskRepository.update(taskId, userId, {
        attachments: task.attachments
      });

      return {
        success: true,
        message: 'Attachment deleted successfully',
      };
    } catch (error) {
      console.error('Delete attachment error:', error);
      return {
        success: false,
        message: 'Failed to delete attachment',
      };
    }
  }

  async getAttachmentStream(taskId: string, userId: string, attachmentId: string): Promise<{
    success: boolean;
    message: string;
    stream?: any;
    attachment?: any;
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task || !task.attachments) {
        return {
          success: false,
          message: 'Task or attachments not found',
        };
      }

      // Find the attachment
      const attachment = task.attachments.find(
        (att: any) => att._id?.toString() === attachmentId || 
                     att.id === attachmentId ||
                     att.filename === attachmentId
      );

      if (!attachment) {
        return {
          success: false,
          message: 'Attachment not found',
        };
      }

      // If using Cloudinary, return the URL
      if (this.useCloudinary && attachment.cloudinaryUrl) {
        return {
          success: true,
          message: 'Attachment URL ready',
          attachment: {
            ...attachment,
            url: attachment.cloudinaryUrl,
          },
        };
      }
      
      // Local file system
      if (attachment.path && fs.existsSync(attachment.path)) {
        const stream = fs.createReadStream(attachment.path);
        return {
          success: true,
          message: 'Attachment stream ready',
          stream,
          attachment,
        };
      }

      return {
        success: false,
        message: 'File not found',
      };
    } catch (error) {
      console.error('Get attachment stream error:', error);
      return {
        success: false,
        message: 'Failed to get attachment',
      };
    }
  }

  async getAttachmentUrl(taskId: string, userId: string, attachmentId: string): Promise<{
    success: boolean;
    message: string;
    url?: string;
    attachment?: any;
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task || !task.attachments) {
        return {
          success: false,
          message: 'Task or attachments not found',
        };
      }

      const attachment = task.attachments.find(
        (att: any) => att._id?.toString() === attachmentId || 
                     att.id === attachmentId ||
                     att.filename === attachmentId
      );

      if (!attachment) {
        return {
          success: false,
          message: 'Attachment not found',
        };
      }

      if (this.useCloudinary && attachment.cloudinaryUrl) {
        return {
          success: true,
          message: 'Attachment URL retrieved',
          url: attachment.cloudinaryUrl,
          attachment,
        };
      }

      if (attachment.path) {
        // For local files, you might want to create a signed URL or serve directly
        return {
          success: true,
          message: 'Local file attachment',
          url: `/api/v1/attachments/${taskId}/${attachmentId}/download`,
          attachment,
        };
      }

      return {
        success: false,
        message: 'No URL available for attachment',
      };
    } catch (error) {
      console.error('Get attachment URL error:', error);
      return {
        success: false,
        message: 'Failed to get attachment URL',
      };
    }
  }
}