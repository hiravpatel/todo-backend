import { TodoCategory } from '../entities/Category';

export class CreateTaskDto {
  title: string;
  description?: string;
  categoryId?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate: Date;
  dueTime?: string;
  tags?: string[];
  subtasks?: string[];
}

export class UpdateTaskDto {
  title?: string;
  description?: string;
  categoryId?: string;
  category?: TodoCategory; // For TypeORM relationship
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  dueTime?: string;
  tags?: string[];
  isCompleted?: boolean;
  isArchived?: boolean;
  position?: number;
}

export class TaskFilterDto {
  categoryId?: string;
  priority?: string;
  isCompleted?: boolean;
  isArchived?: boolean;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}