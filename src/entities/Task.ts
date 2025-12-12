// src/entities/Task.ts
import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn, 
  UpdateDateColumn,
  Index
} from 'typeorm';

@Entity('todo_tasks')
export class TodoTask {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string' })
  title: string;

  @Column({ type: 'string', nullable: true })
  description: string;

  @Column({ type: 'string' })
  priority: 'low' | 'medium' | 'high';

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'string', nullable: true })
  dueTime: string;

  @Column({ type: 'boolean', default: false })
  isCompleted: boolean;

  @Column({ type: 'boolean', default: false })
  isArchived: boolean;

  @Column({ type: 'array', nullable: true })
  tags: string[];

  @Column({ type: 'number', default: 0 })
  position: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'date', nullable: true })
  completedAt: Date;

  // Store references as strings (ObjectId strings)
  @Column({ type: 'string' })
  @Index()
  userId: string;

  @Column({ type: 'string', nullable: true })
  @Index()
  categoryId: string;

  // Embedded subtasks (MongoDB style)
  @Column(type => EmbeddedSubtask)
  subtasks: EmbeddedSubtask[];

  // Embedded attachments (MongoDB style)
  @Column(type => EmbeddedAttachment)
  attachments: EmbeddedAttachment[];

  // Embedded recurrences (MongoDB style)
  @Column(type => EmbeddedRecurrence)
  recurrences: EmbeddedRecurrence[];

  // Denormalized fields for easier queries
  @Column({ type: 'string', nullable: true })
  categoryName: string;

  @Column({ type: 'string', nullable: true })
  userEmail: string;
}

// Embedded classes (no @Entity decorator)
export class EmbeddedSubtask {
  @Column({ type: 'string' })
  title: string;

  @Column({ type: 'boolean', default: false })
  isCompleted: boolean;

  @Column({ type: 'number', default: 0 })
  position: number;

  @Column({ type: 'date', nullable: true })
  completedAt: Date;
}

// src/entities/Task.ts
export class EmbeddedAttachment {
  @Column({ type: 'string' })
  filename: string;

  @Column({ type: 'string' })
  originalName: string;

  @Column({ type: 'string' })
  mimeType: string;

  @Column({ type: 'number' })
  size: number;

  @Column({ type: 'string', nullable: true })
  path: string; // Make nullable since we might use Cloudinary

  @Column({ type: 'string', nullable: true })
  thumbnailPath: string;

  @Column({ type: 'date' })
  uploadedAt: Date;

  // Cloudinary properties
  @Column({ type: 'string', nullable: true })
  cloudinaryPublicId: string;

  @Column({ type: 'string', nullable: true })
  cloudinaryUrl: string;

  @Column({ type: 'string', nullable: true })
  thumbnailUrl: string;

  // Add optional id for referencing
  @Column({ type: 'string', nullable: true })
  id: string; // Add this for easier referencing

  constructor(data?: Partial<EmbeddedAttachment>) {
    if (data) {
      Object.assign(this, data);
      if (!this.id) {
        // Generate a simple ID if not provided
        this.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
      }
      if (!this.uploadedAt) {
        this.uploadedAt = new Date();
      }
    }
  }
}

export class EmbeddedRecurrence {
  @Column({ type: 'string' })
  pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

  @Column({ type: 'number', default: 1 })
  interval?: number; // Make optional with nullable: true

  @Column({ type: 'array', nullable: true })
  daysOfWeek: string[];

  @Column({ type: 'number', nullable: true })
  dayOfMonth: number;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'number', nullable: true })
  occurrences: number;

  @Column({ type: 'boolean', default: false })
  isActive: boolean;

  @Column({ type: 'date' })
  createdAt: Date;

  @Column({ type: 'date' })
  updatedAt: Date; // Add this line

}