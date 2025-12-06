import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import * as fs from 'fs';
import { TaskAttachment } from '../entities/Attachment';

export class AttachmentRepository {
  private repository: Repository<TaskAttachment>;

  constructor() {
    this.repository = AppDataSource.getRepository(TaskAttachment);
  }

  async create(attachmentData: Partial<TaskAttachment>): Promise<TaskAttachment> {
    const attachment = this.repository.create(attachmentData);
    return await this.repository.save(attachment);
  }

  async findByTask(taskId: string, userId: string): Promise<TaskAttachment[]> {
    return await this.repository.find({
      where: { task: { id: taskId, user: { id: userId } } },
      order: { uploadedAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<TaskAttachment | null> {
    return await this.repository.findOne({
      where: { id, task: { user: { id: userId } } },
      relations: ['task'],
    });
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
      id,
      task: { user: { id: userId } },
    });
    return result.affected ? result.affected > 0 : false;
  }
}