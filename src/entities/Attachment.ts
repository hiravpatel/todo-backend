// src/entities/Attachment.ts
import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn,
  Index
} from 'typeorm';

@Entity('task_attachments')
export class TaskAttachment {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string' })
  filename: string;

  @Column({ type: 'string' })
  originalName: string;

  @Column({ type: 'string' })
  mimeType: string;

  @Column({ type: 'number' })
  size: number;

  @Column({ type: 'string' })
  path: string;

  @Column({ type: 'string', nullable: true })
  thumbnailPath: string;

  @CreateDateColumn()
  uploadedAt: Date;

  // Store task reference as string (ObjectId string)
  @Column({ type: 'string' })
  @Index()
  taskId: string;
}