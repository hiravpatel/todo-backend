import { CreateSubtaskDto, UpdateSubtaskDto } from '../dto/subtask.dto';
import { TodoSubtask } from '../entities/Subtask';
import { SubtaskRepository } from '../repository/SubtaskRepository';
import { TaskRepository } from '../repository/TaskRepository';

export class SubtaskService {
  private subtaskRepository: SubtaskRepository;
  private taskRepository: TaskRepository;

  constructor() {
    this.subtaskRepository = new SubtaskRepository();
    this.taskRepository = new TaskRepository();
  }

  async createSubtask(taskId: string, userId: string, subtaskData: CreateSubtaskDto): Promise<{
    success: boolean;
    message: string;
    subtask?: TodoSubtask;
  }> {
    try {
      // Verify task exists and belongs to user
      const task = await this.taskRepository.findById(taskId, userId);
      if (!task) {
        return {
          success: false,
          message: 'Task not found',
        };
      }

      // For MongoDB, pass taskId as string, not task object
      const subtask = await this.subtaskRepository.create({
        ...subtaskData,
        taskId: taskId, // Store taskId as string
      });

      return {
        success: true,
        message: 'Subtask created successfully',
        subtask,
      };
    } catch (error) {
      console.error('Create subtask error:', error);
      return {
        success: false,
        message: 'Failed to create subtask',
      };
    }
  }

  async getTaskSubtasks(taskId: string, userId: string): Promise<{
    success: boolean;
    message: string;
    subtasks?: TodoSubtask[];
  }> {
    try {
      const subtasks = await this.subtaskRepository.findByTask(taskId, userId);

      return {
        success: true,
        message: 'Subtasks retrieved successfully',
        subtasks,
      };
    } catch (error) {
      console.error('Get subtasks error:', error);
      return {
        success: false,
        message: 'Failed to retrieve subtasks',
      };
    }
  }

  async updateSubtask(id: string, userId: string, subtaskData: UpdateSubtaskDto): Promise<{
    success: boolean;
    message: string;
    subtask?: TodoSubtask;
  }> {
    try {
      const subtask = await this.subtaskRepository.update(id, userId, subtaskData);
      
      if (!subtask) {
        return {
          success: false,
          message: 'Subtask not found',
        };
      }

      return {
        success: true,
        message: 'Subtask updated successfully',
        subtask,
      };
    } catch (error) {
      console.error('Update subtask error:', error);
      return {
        success: false,
        message: 'Failed to update subtask',
      };
    }
  }

  async deleteSubtask(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const deleted = await this.subtaskRepository.delete(id, userId);
      
      if (!deleted) {
        return {
          success: false,
          message: 'Subtask not found',
        };
      }

      return {
        success: true,
        message: 'Subtask deleted successfully',
      };
    } catch (error) {
      console.error('Delete subtask error:', error);
      return {
        success: false,
        message: 'Failed to delete subtask',
      };
    }
  }

  async markSubtaskComplete(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
    subtask?: TodoSubtask;
  }> {
    try {
      const subtask = await this.subtaskRepository.markComplete(id, userId);
      
      if (!subtask) {
        return {
          success: false,
          message: 'Subtask not found',
        };
      }

      return {
        success: true,
        message: 'Subtask marked as complete',
        subtask,
      };
    } catch (error) {
      console.error('Mark subtask complete error:', error);
      return {
        success: false,
        message: 'Failed to mark subtask as complete',
      };
    }
  }
}