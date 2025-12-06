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
  
  @Entity('todo_subtasks')
  export class TodoSubtask {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'varchar', length: 255 })
    title: string;
  
    @Column({ type: 'boolean', default: false })
    isCompleted: boolean;
  
    @Column({ type: 'integer', default: 0 })
    position: number;
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  
    @Column({ type: 'timestamp', nullable: true })
    completedAt: Date;
  
    // Foreign key
    @Column({ type: 'uuid' })
    taskId: string;
  
    // Relationships
    @ManyToOne(() => TodoTask, (task) => task.subtasks, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'taskId' })
    task: TodoTask;
  }