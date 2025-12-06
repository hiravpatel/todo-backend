export class CreateSubtaskDto {
    title: string;
    position?: number;
  }
  
  export class UpdateSubtaskDto {
    title?: string;
    isCompleted?: boolean;
    position?: number;
  }