export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  assignee?: string;
}

// The shapes of what clients may send. Keeping them next to the model makes the controller signatures readable.
export interface CreateTaskBody {
  title?: string;
  assignee?: string;
}

export interface UpdateTaskBody {
  title?: string;
  status?: TaskStatus;
  assignee?: string;
}

export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'doing', 'done'];
