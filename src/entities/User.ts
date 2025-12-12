// src/entities/User.ts
import {    
  Entity,
  ObjectIdColumn,
  ObjectId,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index  
} from 'typeorm'; 

@Entity('users')
export class User {
  @ObjectIdColumn()
  _id: ObjectId;

  get id(): string {
    return this._id.toString();
  }

  @Column({ type: 'string', nullable: true })
  @Index({ unique: true, sparse: true })
  username: string | null;

  @Column({ type: 'string', nullable: true })
  @Index({ unique: true, sparse: true })
  email: string | null;

  @Column({ type: 'string' })
  password: string;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}