import { CreateRecurrenceDto, UpdateRecurrenceDto } from '../dto/recurrence.dto';
import { TaskRecurrence } from '../entities/Recurrence';
import { RecurrenceRepository } from '../repository/RecurrenceRepository';
import { TaskRepository } from '../repository/TaskRepository';

export class RecurrenceService {
  private recurrenceRepository: RecurrenceRepository;
  private taskRepository: TaskRepository;

  constructor() {
    this.recurrenceRepository = new RecurrenceRepository();
    this.taskRepository = new TaskRepository();
  }

  async createRecurrence(taskId: string, userId: string, recurrenceData: CreateRecurrenceDto): Promise<{
    success: boolean;
    message: string;
    recurrence?: TaskRecurrence;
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

      const recurrence = await this.recurrenceRepository.create({
        ...recurrenceData,
        task: task, // Pass the full task object from repository
        isActive: true,
      });

      return {
        success: true,
        message: 'Recurrence created successfully',
        recurrence,
      };
    } catch (error) {
      console.error('Create recurrence error:', error);
      return {
        success: false,
        message: 'Failed to create recurrence',
      };
    }
  }

  // ... rest of the methods remain the same
  async getTaskRecurrences(taskId: string, userId: string): Promise<{
    success: boolean;
    message: string;
    recurrences?: TaskRecurrence[];
  }> {
    try {
      const recurrences = await this.recurrenceRepository.findByTask(taskId, userId);

      return {
        success: true,
        message: 'Recurrences retrieved successfully',
        recurrences,
      };
    } catch (error) {
      console.error('Get recurrences error:', error);
      return {
        success: false,
        message: 'Failed to retrieve recurrences',
      };
    }
  }

  async updateRecurrence(id: string, userId: string, recurrenceData: UpdateRecurrenceDto): Promise<{
    success: boolean;
    message: string;
    recurrence?: TaskRecurrence;
  }> {
    try {
      const recurrence = await this.recurrenceRepository.update(id, userId, recurrenceData);
      
      if (!recurrence) {
        return {
          success: false,
          message: 'Recurrence not found',
        };
      }

      return {
        success: true,
        message: 'Recurrence updated successfully',
        recurrence,
      };
    } catch (error) {
      console.error('Update recurrence error:', error);
      return {
        success: false,
        message: 'Failed to update recurrence',
      };
    }
  }

  async deleteRecurrence(id: string, userId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const deleted = await this.recurrenceRepository.delete(id, userId);
      
      if (!deleted) {
        return {
          success: false,
          message: 'Recurrence not found',
        };
      }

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