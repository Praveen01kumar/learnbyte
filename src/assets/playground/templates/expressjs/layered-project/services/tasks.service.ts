import { AppError } from '../middleware/errorHandler';
import { CreateTaskBody, Task, TaskStatus, TASK_STATUSES, UpdateTaskBody } from '../models/task';

// Business rules live here. No req, no res, so the class is easy to test without HTTP.
export class TasksService {
  private tasks: Task[] = [
    { id: 1, title: 'Order spare keyboards', status: 'todo', assignee: 'Neha' },
    { id: 2, title: 'Fix the projector cable', status: 'doing' },
  ];
  private nextId = 3;

  list(status?: string): Task[] {
    if (!status) return [...this.tasks];
    if (!this.isStatus(status)) throw new AppError(400, `status must be one of ${TASK_STATUSES.join(', ')}`);
    return this.tasks.filter((t) => t.status === status);
  }

  get(id: number): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) throw new AppError(404, `Task ${id} not found`);
    return task;
  }

  create(body: CreateTaskBody): Task {
    const title = body.title?.trim();
    if (!title) throw new AppError(400, 'title is required');
    const task: Task = { id: this.nextId++, title, status: 'todo', assignee: body.assignee };
    this.tasks.push(task);
    return task;
  }

  update(id: number, body: UpdateTaskBody): Task {
    const task = this.get(id);
    if (body.status !== undefined) {
      if (!this.isStatus(body.status)) throw new AppError(400, `status must be one of ${TASK_STATUSES.join(', ')}`);
      // A small business rule: finished tasks cannot go back to "todo".
      if (task.status === 'done' && body.status === 'todo') throw new AppError(409, 'A finished task cannot be reopened as todo');
      task.status = body.status;
    }
    if (body.title !== undefined) task.title = body.title;
    if (body.assignee !== undefined) task.assignee = body.assignee;
    return task;
  }

  remove(id: number): void {
    const task = this.get(id);
    this.tasks = this.tasks.filter((t) => t !== task);
  }

  private isStatus(value: string): value is TaskStatus {
    return (TASK_STATUSES as readonly string[]).includes(value);
  }
}
