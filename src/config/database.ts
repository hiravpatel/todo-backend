import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User'; 
import { TodoCategory } from '../entities/Category';
import { TodoSubtask } from '../entities/Subtask';
import { TodoTask } from '../entities/Task';
import { TaskRecurrence } from '../entities/Recurrence';
import { TaskAttachment } from '../entities/Attachment';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'todo_app',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, TodoCategory, TodoSubtask, TodoTask, TaskRecurrence, TaskAttachment],
  migrations: [],
  subscribers: [],
});