import { Request, Response, Router } from 'express';
import { AppError } from '../middleware/errorHandler';
import { CreateTaskBody, Task, UpdateTaskBody } from '../models/task';
import { TasksService } from '../services/tasks.service';

// Controllers translate HTTP into service calls and back. The generics on Request describe
// <route params, response body, request body, query string>.
export function createTasksRouter(service: TasksService): Router {
  const router = Router();

  const parseId = (raw: string): number => {
    const id = Number(raw);
    if (!Number.isInteger(id)) throw new AppError(400, `"${raw}" is not a valid id`);
    return id;
  };

  router.get('/', (req: Request<{}, Task[], unknown, { status?: string }>, res: Response<Task[]>) => {
    res.json(service.list(req.query.status));
  });

  router.get('/:id', (req: Request<{ id: string }>, res: Response<Task>) => {
    res.json(service.get(parseId(req.params.id)));
  });

  router.post('/', (req: Request<{}, Task, CreateTaskBody>, res: Response<Task>) => {
    res.status(201).json(service.create(req.body));
  });

  router.patch('/:id', (req: Request<{ id: string }, Task, UpdateTaskBody>, res: Response<Task>) => {
    res.json(service.update(parseId(req.params.id), req.body));
  });

  router.delete('/:id', (req: Request<{ id: string }>, res: Response) => {
    service.remove(parseId(req.params.id));
    res.sendStatus(204);
  });

  return router;
}
