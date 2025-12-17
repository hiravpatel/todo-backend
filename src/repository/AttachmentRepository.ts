import { Repository, ObjectId } from 'typeorm';
import { AppDataSource } from '../config/database';
import * as fs from 'fs';
import { TaskAttachment } from '../entities/Attachment';
import { TodoTask } from '../entities/Task';

export class AttachmentRepository {
  private repository: Repository<TaskAttachment>;
  private taskRepository: Repository<TodoTask>;

  constructor() {
    this.repository = AppDataSource.getRepository(TaskAttachment);
    this.taskRepository = AppDataSource.getRepository(TodoTask);
  }

  async create(attachmentData: Partial<TaskAttachment>): Promise<TaskAttachment> {
    const attachment = this.repository.create(attachmentData);
    return await this.repository.save(attachment);
  }

  async findByTask(taskId: string, userId: string): Promise<TaskAttachment[]> {
    // First verify the task belongs to the user
    const task = await this.taskRepository.findOne({
      where: {
        _id: new ObjectId(taskId),
        userId: userId
      }
    });

    if (!task) {
      return [];
    }

    // Then find attachments for this task
    return await this.repository.find({
      where: {
        taskId: taskId
      },
      order: { uploadedAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<TaskAttachment | null> {
    const attachment = await this.repository.findOne({
      where: {
        _id: new ObjectId(id)
      }
    });

    if (!attachment) {
      return null;
    }

    // Verify the task belongs to the user
    const task = await this.taskRepository.findOne({
      where: {
        _id: new ObjectId(attachment.taskId),
        userId: userId
      }
    });

    if (!task) {
      return null;
    }

    return attachment;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const attachment = await this.findById(id, userId);
    if (!attachment) return false;

    // Delete file from storage
    try {
      if (fs.existsSync(attachment.path)) {
        fs.unlinkSync(attachment.path);
      }
      if (attachment.thumbnailPath && fs.existsSync(attachment.thumbnailPath)) {
        fs.unlinkSync(attachment.thumbnailPath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }

    const result = await this.repository.delete({
      _id: new ObjectId(id)
    });
    return result.affected ? result.affected > 0 : false;
  }

  // Additional helper method
  async deleteByTaskId(taskId: string): Promise<boolean> {
    const attachments = await this.repository.find({
      where: { taskId: taskId }
    });

    // Delete all files
    for (const attachment of attachments) {
      try {
        if (fs.existsSync(attachment.path)) {
          fs.unlinkSync(attachment.path);
        }
        if (attachment.thumbnailPath && fs.existsSync(attachment.thumbnailPath)) {
          fs.unlinkSync(attachment.thumbnailPath);
        }
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }

    const result = await this.repository.delete({
      taskId: taskId
    });
    return result.affected ? result.affected > 0 : false;
  }
}