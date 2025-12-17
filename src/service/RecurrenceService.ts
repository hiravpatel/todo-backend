import { TaskRepository } from '../repository/TaskRepository';
import { TodoTask } from '../entities/Task';
import { CreateRecurrenceDto } from '../dto/recurrence.dto';

export class RecurrenceService {
  private taskRepository: TaskRepository;

  constructor() {
    this.taskRepository = new TaskRepository();
  }

  async createRecurrence(taskId: string, userId: string, recurrenceData: CreateRecurrenceDto): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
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

      // Validate recurrence data
      if (recurrenceData.pattern === 'weekly' && (!recurrenceData.daysOfWeek || recurrenceData.daysOfWeek.length === 0)) {
        return {
          success: false,
          message: 'Weekly recurrence requires at least one day of week',
        };
      }

      if (recurrenceData.pattern === 'monthly' && !recurrenceData.dayOfMonth) {
        return {
          success: false,
          message: 'Monthly recurrence requires day of month',
        };
      }

      // Initialize recurrences array if it doesn't exist
      if (!task.recurrences) {
        task.recurrences = [];
      }

      // Create recurrence object
      const recurrence = {
        pattern: recurrenceData.pattern,
        interval: recurrenceData.interval || 1, // Provide default value
        daysOfWeek: recurrenceData.daysOfWeek || [],
        dayOfMonth: recurrenceData.dayOfMonth || undefined,
        startDate: recurrenceData.startDate || undefined,
        endDate: recurrenceData.endDate || undefined,
        occurrences: recurrenceData.occurrences || undefined,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
  
  

      // Add recurrence to task
      task.recurrences.push(recurrence);

      // Save the updated task
      const updatedTask = await this.taskRepository.update(taskId, userId, {
        recurrences: task.recurrences
      });

      return {
        success: true,
        message: 'Recurrence created successfully',
        task: updatedTask,
      };
    } catch (error) {
      console.error('Create recurrence error:', error);
      return {
        success: false,
        message: 'Failed to create recurrence',
      };
    }
  }

  async getTaskRecurrences(taskId: string, userId: string): Promise<{
    success: boolean;
    message: string;
    recurrences?: any[];
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task) {
        return {
          success: false,
          message: 'Task not found',
        };
      }

      return {
        success: true,
        message: 'Recurrences retrieved successfully',
        recurrences: task.recurrences || [],
      };
    } catch (error) {
      console.error('Get recurrences error:', error);
      return {
        success: false,
        message: 'Failed to retrieve recurrences',
      };
    }
  }

  async updateRecurrence(taskId: string, userId: string, recurrenceIndex: number, updateData: Partial<CreateRecurrenceDto>): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task || !task.recurrences) {
        return {
          success: false,
          message: 'Task not found or no recurrences',
        };
      }

      if (recurrenceIndex < 0 || recurrenceIndex >= task.recurrences.length) {
        return {
          success: false,
          message: 'Recurrence not found',
        };
      }

      // Update the recurrence
      task.recurrences[recurrenceIndex] = {
        ...task.recurrences[recurrenceIndex],
        ...updateData,
        updatedAt: new Date(),
      };

      // Save the updated task
      const updatedTask = await this.taskRepository.update(taskId, userId, {
        recurrences: task.recurrences
      });

      return {
        success: true,
        message: 'Recurrence updated successfully',
        task: updatedTask,
      };
    } catch (error) {
      console.error('Update recurrence error:', error);
      return {
        success: false,
        message: 'Failed to update recurrence',
      };
    }
  }

  async deleteRecurrence(taskId: string, userId: string, recurrenceIndex: number): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task || !task.recurrences) {
        return {
          success: false,
          message: 'Task not found or no recurrences',
        };
      }

      if (recurrenceIndex < 0 || recurrenceIndex >= task.recurrences.length) {
        return {
          success: false,
          message: 'Recurrence not found',
        };
      }

      // Remove recurrence from array
      task.recurrences.splice(recurrenceIndex, 1);

      // Save the updated task
      await this.taskRepository.update(taskId, userId, {
        recurrences: task.recurrences
      });

      return {
        success: true,
        message: 'Recurrence deleted successfully',
      };
    } catch (error) {
      console.error('Delete recurrence error:', error);
      return {
        success: false,
        message: 'Failed to delete recurrence',
      };
    }
  }
}