import { DayOfWeek } from "../enums/enum";

export class CreateRecurrenceDto {
  pattern: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  interval?: number;
  daysOfWeek?: DayOfWeek[];
  dayOfMonth?: number;
  startDate?: Date;
  endDate?: Date;
  occurrences?: number;
}

export class UpdateRecurrenceDto {
  pattern?: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  interval?: number;
  daysOfWeek?: DayOfWeek[];
  dayOfMonth?: number;
  startDate?: Date;
  endDate?: Date;
  occurrences?: number;
  isActive?: boolean;
}