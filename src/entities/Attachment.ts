import { 
    Entity, 
    PrimaryGeneratedColumn, 
    Column, 
    CreateDateColumn, 
    ManyToOne,
    JoinColumn
  } from 'typeorm';
  import { TodoTask } from './Task';
  
  @Entity('task_attachments')
  export class TaskAttachment {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'varchar', length: 255 })
    filename: string;
  
    @Column({ type: 'varchar', length: 255 })
    originalName: string;
  
    @Column({ type: 'varchar', length: 100 })
    mimeType: string;
  
    @Column({ type: 'integer' })
    size: number;
  
    @Column({ type: 'varchar', length: 500 })
    path: string;
  
    @Column({ type: 'varchar', length: 500, nullable: true })
    thumbnailPath: string;
  
    @CreateDateColumn()
    uploadedAt: Date;
  
    // Foreign key
    @Column({ type: 'uuid' })
    taskId: string;
  
    // Relationships
    @ManyToOne(() => TodoTask, (task) => task.attachments, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'taskId' })
    task: TodoTask;
  }