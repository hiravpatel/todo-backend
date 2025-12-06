import { 
    Entity, 
    PrimaryGeneratedColumn, 
    Column, 
    CreateDateColumn, 
    UpdateDateColumn, 
    ManyToOne,
    JoinColumn
  } from 'typeorm';
  import { TodoTask } from './Task';
  import { DayOfWeek } from '../enums/enum';
  
  @Entity('task_recurrences')
  export class TaskRecurrence {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ 
      type: 'enum', 
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom'],
      default: 'weekly' 
    })
    pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  
    @Column({ type: 'integer', default: 1 })
    interval: number;
  
    @Column({ type: 'simple-array', nullable: true })
    daysOfWeek: DayOfWeek[];
  
    @Column({ type: 'integer', nullable: true })
    dayOfMonth: number;
  
    @Column({ type: 'date', nullable: true })
    startDate: Date;
  
    @Column({ type: 'date', nullable: true })
    endDate: Date;
  
    @Column({ type: 'integer', nullable: true })
    occurrences: number;
  
    @Column({ type: 'boolean', default: false })
    isActive: boolean;
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  
    // Foreign key
    @Column({ type: 'uuid' })
    taskId: string;
  
    // Relationships
    @ManyToOne(() => TodoTask, (task) => task.recurrences, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'taskId' })
    task: TodoTask;
  }