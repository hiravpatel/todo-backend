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
  import { TodoTask } from './Task';
  import { User } from './User';
  
  @Entity('todo_categories')
  export class TodoCategory {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'varchar', length: 100 })
    name: string;
  
    @Column({ type: 'text', nullable: true })
    description: string;
  
    @Column({ type: 'varchar', length: 50, nullable: true })
    color: string;
  
    @Column({ type: 'varchar', length: 100, nullable: true })
    icon: string;
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  
    // Foreign key
    @Column({ type: 'uuid' })
    userId: string;
  
    // Relationships
    @ManyToOne(() => User, (user) => user.categories, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;
  
    @OneToMany(() => TodoTask, (task) => task.category)
    tasks: TodoTask[];
  }