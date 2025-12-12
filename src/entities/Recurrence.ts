// src/entities/Recurrence.ts
import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index
} from 'typeorm';

@Entity('task_recurrences')
export class TaskRecurrence {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string' })  // Explicitly specify type for MongoDB
  pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

  @Column({ type: 'number', default: 1 })
  interval: number;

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Store task reference as ObjectId
  @Column({ type: 'string' })
  @Index()
  taskId: string;

  // Note: MongoDB doesn't support traditional relationships like SQL
  // You'll need to manually populate or use references
}