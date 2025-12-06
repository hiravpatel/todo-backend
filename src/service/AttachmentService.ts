import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { AttachmentRepository } from '../repository/AttachmentRepository';
import { TaskRepository } from '../repository/TaskRepository';
import { TaskAttachment } from '../entities/Attachment';

export class AttachmentService {
  private attachmentRepository: AttachmentRepository;
  private taskRepository: TaskRepository;
  private uploadDir: string;

  constructor() {
    this.attachmentRepository = new AttachmentRepository();
    this.taskRepository = new TaskRepository();
    this.uploadDir = path.join(process.cwd(), 'uploads');
    
    // Create upload directory if it doesn't exist
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadAttachment(taskId: string, userId: string, file: Express.Multer.File): Promise<{
    success: boolean;
    message: string;
    attachment?: TaskAttachment;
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
  
      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const uniqueSuffix = crypto.randomBytes(16).toString('hex');
      const filename = `${uniqueSuffix}${fileExtension}`;
      const filePath = path.join(this.uploadDir, filename);
  
      // Save file
      fs.writeFileSync(filePath, file.buffer);
  
      // Create attachment record - pass the full task object
      const attachment = await this.attachmentRepository.create({
        filename: filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: filePath,
        task: task, // Pass the full task object from repository
      });
  
      return {
        success: true,
        message: 'Attachment uploaded successfully',
        attachment,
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
    attachments?: TaskAttachment[];
  }> {
    try {
      const attachments = await this.attachmentRepository.findByTask(taskId, userId);

      return {
        success: true,
        message: 'Attachments retrieved successfully',
        attachments,
      };
    } catch (error) {
      console.error('Get attachments error:', error);
      return {
        success: false,
        message: 'Failed to retrieve attachments',
      };
    }
  }

  async deleteAttachment(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const deleted = await this.attachmentRepository.delete(id, userId);
      
      if (!deleted) {
        return {
          success: false,
          message: 'Attachment not found',
        };
      }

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

  async getAttachmentStream(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
    stream?: fs.ReadStream;
    attachment?: TaskAttachment;
  }> {
    try {
      const attachment = await this.attachmentRepository.findById(id, userId);
      
      if (!attachment) {
        return {
          success: false,
          message: 'Attachment not found',
        };
      }

      if (!fs.existsSync(attachment.path)) {
        return {
          success: false,
          message: 'File not found on server',
        };
      }

      const stream = fs.createReadStream(attachment.path);

      return {
        success: true,
        message: 'Attachment stream ready',
        stream,
        attachment,
      };
    } catch (error) {
      console.error('Get attachment stream error:', error);
      return {
        success: false,
        message: 'Failed to get attachment',
      };
    }
  }
}