// src/entities/Subtask.ts
import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index
} from 'typeorm';

@Entity('todo_subtasks')
export class TodoSubtask {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string' })
  title: string;

  @Column({ type: 'boolean', default: false })
  isCompleted: boolean;

  @Column({ type: 'number', default: 0 })
  position: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'date', nullable: true })
  completedAt: Date;

  // Store task reference as string (ObjectId string)
  @Column({ type: 'string' })
  @Index()
  taskId: string;
}