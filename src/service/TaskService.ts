import { CreateTaskDto, UpdateTaskDto, TaskFilterDto } from "../dto/task.dto";
import { CreateSubtaskDto } from "../dto/subtask.dto";
import { TaskRepository } from "../repository/TaskRepository";
import { SubtaskRepository } from "../repository/SubtaskRepository";
import { CategoryRepository } from "../repository/CategoryRepository";
import { TodoTask } from "../entities/Task";
import { TodoSubtask } from "../entities/Subtask";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";

export class TaskService {
  private taskRepository: TaskRepository;
  private subtaskRepository: SubtaskRepository;
  private categoryRepository: CategoryRepository;

  constructor() {
    this.taskRepository = new TaskRepository();
    this.subtaskRepository = new SubtaskRepository();
    this.categoryRepository = new CategoryRepository();
  }

  async createTask(
    userId: string,
    taskData: CreateTaskDto
  ): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      // Validate category if provided
      let category = null;
      if (taskData.categoryId) {
        category = await this.categoryRepository.findById(
          taskData.categoryId,
          userId
        );
        if (!category) {
          return {
            success: false,
            message: "Category not found",
          };
        }
      }

      // Get user repository to get full user object
      const userRepository = AppDataSource.getRepository(User);
      const user = await userRepository.findOne({ where: { id: userId } });

      if (!user) {
        return {
          success: false,
          message: "User not found",
        };
      }

      const taskToCreate: any = {
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        dueTime: taskData.dueTime,
        tags: taskData.tags,
        userId: userId,
        categoryId: taskData.categoryId || null,
      };

      delete taskToCreate.user;
      delete taskToCreate.category;

      const task = await this.taskRepository.create(taskToCreate);

      // For subtasks
      if (taskData.subtasks && taskData.subtasks.length > 0) {
        for (let i = 0; i < taskData.subtasks.length; i++) {
          const subtaskData: any = {
            title: taskData.subtasks[i],
            taskId: task.id, // Use taskId string
            position: i,
          };

          // Remove problematic property
          delete subtaskData.task;

          await this.subtaskRepository.create(subtaskData);
        }
      }

      return {
        success: true,
        message: "Task created successfully",
        task,
      };
    } catch (error) {
      console.error("Create task error:", error);
      return {
        success: false,
        message: "Failed to create task",
      };
    }
  }

  async updateTask(
    id: string,
    userId: string,
    taskData: UpdateTaskDto
  ): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      // Handle category if provided
      let category = null;
      if (taskData.categoryId) {
        category = await this.categoryRepository.findById(
          taskData.categoryId,
          userId
        );
        if (!category) {
          return {
            success: false,
            message: "Category not found",
          };
        }
        // Remove categoryId from taskData as we'll use category object
        const { categoryId, ...rest } = taskData;
        taskData = { ...rest, category };
      }

      const task = await this.taskRepository.update(id, userId, taskData);

      if (!task) {
        return {
          success: false,
          message: "Task not found",
        };
      }

      return {
        success: true,
        message: "Task updated successfully",
        task,
      };
    } catch (error) {
      console.error("Update task error:", error);
      return {
        success: false,
        message: "Failed to update task",
      };
    }
  }

  // ... rest of the methods remain the same
  async getUserTasks(
    userId: string,
    filters?: TaskFilterDto
  ): Promise<{
    success: boolean;
    message: string;
    tasks?: TodoTask[];
    count?: number;
  }> {
    try {
      const tasks = await this.taskRepository.findByUser(userId, filters);

      return {
        success: true,
        message: "Tasks retrieved successfully",
        tasks,
        count: tasks.length,
      };
    } catch (error) {
      console.error("Get tasks error:", error);
      return {
        success: false,
        message: "Failed to retrieve tasks",
      };
    }
  }

  async getTask(
    id: string,
    userId: string
  ): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      const task = await this.taskRepository.findById(id, userId);

      if (!task) {
        return {
          success: false,
          message: "Task not found",
        };
      }

      return {
        success: true,
        message: "Task retrieved successfully",
        task,
      };
    } catch (error) {
      console.error("Get task error:", error);
      return {
        success: false,
        message: "Failed to retrieve task",
      };
    }
  }

  async deleteTask(
    id: string,
    userId: string
  ): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const deleted = await this.taskRepository.delete(id, userId);

      if (!deleted) {
        return {
          success: false,
          message: "Task not found",
        };
      }

      return {
        success: true,
        message: "Task deleted successfully",
      };
    } catch (error) {
      console.error("Delete task error:", error);
      return {
        success: false,
        message: "Failed to delete task",
      };
    }
  }

  async markTaskComplete(
    id: string,
    userId: string
  ): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      const task = await this.taskRepository.markComplete(id, userId);

      if (!task) {
        return {
          success: false,
          message: "Task not found",
        };
      }

      return {
        success: true,
        message: "Task marked as complete",
        task,
      };
    } catch (error) {
      console.error("Mark task complete error:", error);
      return {
        success: false,
        message: "Failed to mark task as complete",
      };
    }
  }

  async toggleTaskArchive(
    id: string,
    userId: string
  ): Promise<{
    success: boolean;
    message: string;
    task?: TodoTask;
  }> {
    try {
      const task = await this.taskRepository.toggleArchive(id, userId);

      if (!task) {
        return {
          success: false,
          message: "Task not found",
        };
      }

      const message = task.isArchived
        ? "Task archived successfully"
        : "Task unarchived successfully";

      return {
        success: true,
        message,
        task,
      };
    } catch (error) {
      console.error("Toggle task archive error:", error);
      return {
        success: false,
        message: "Failed to toggle task archive",
      };
    }
  }
}
