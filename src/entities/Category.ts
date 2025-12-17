// src/entities/Category.ts
import { 
  Entity, 
  ObjectIdColumn,
  ObjectId,
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index
} from 'typeorm';

@Entity('todo_categories')
export class TodoCategory {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string' })
  name: string;

  @Column({ type: 'string', nullable: true })
  description: string;

  @Column({ type: 'string', nullable: true })
  color: string;

  @Column({ type: 'string', nullable: true })
  icon: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Store user reference as string (ObjectId string)
  @Column({ type: 'string' })
  @Index()
  userId: string;
}