import {    
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index  
} from 'typeorm'; 
import { TodoCategory } from './Category';
import { TodoTask } from './Task';

@Entity('users')
export class User {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @Index({ unique: true, where: "username IS NOT NULL" })
  username: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  @Index({ unique: true, where: "email IS NOT NULL" })
  email: string | null;  

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => TodoCategory, (category) => category.user)
  categories: TodoCategory[];

  @OneToMany(() => TodoTask, (task) => task.user)
  tasks: TodoTask[];
}
