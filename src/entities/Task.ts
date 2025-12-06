import { 
    Entity, 
    PrimaryGeneratedColumn, 
    Column, 
    CreateDateColumn, 
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn
  } from 'typeorm';
  import { TodoSubtask } from './Subtask';
  import { TodoCategory } from './Category';
  import { User } from './User';
  import { TaskAttachment } from './Attachment';
  import { TaskRecurrence } from './Recurrence';
  
  @Entity('todo_tasks')
  export class TodoTask {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'varchar', length: 255 })
    title: string;
  
    @Column({ type: 'text', nullable: true })
    description: string;
  
    @Column({ 
      type: 'enum', 
      enum: ['low', 'medium', 'high'], 
      default: 'medium' 
    })
    priority: 'low' | 'medium' | 'high';
  
    @Column({ type: 'date' })
    dueDate: Date;
  
    @Column({ type: 'time', nullable: true })
    dueTime: string;
  
    @Column({ type: 'boolean', default: false })
    isCompleted: boolean;
  
    @Column({ type: 'boolean', default: false })
    isArchived: boolean;
  
    @Column({ type: 'simple-array', nullable: true })
    tags: string[];
  
    @Column({ type: 'integer', default: 0 })
    position: number;
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  
    @Column({ type: 'timestamp', nullable: true })
    completedAt: Date;
  
    // Foreign keys
    @Column({ type: 'uuid' })
    userId: string;
  
    @Column({ type: 'uuid', nullable: true })
    categoryId: string;
  
    // Relationships
    @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;
  
    @ManyToOne(() => TodoCategory, (category) => category.tasks, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'categoryId' })
    category: TodoCategory;
  
    @OneToMany(() => TodoSubtask, (subtask) => subtask.task)
    subtasks: TodoSubtask[];
  
    @OneToMany(() => TaskAttachment, (attachment) => attachment.task)
    attachments: TaskAttachment[];
  
    @OneToMany(() => TaskRecurrence, (recurrence) => recurrence.task)
    recurrences: TaskRecurrence[];
  }