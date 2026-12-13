import express, { Express } from 'express';
import { createTasksRouter } from './controllers/tasks.controller';
import { errorHandler, notFound } from './middleware/errorHandler';
import { TasksService } from './services/tasks.service';

// A factory instead of a global app: tests (and this demo) can build as many apps as they like.
export function createApp(service: TasksService = new TasksService()): Express {
  const app = express();
  app.use(express.json());
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/tasks', createTasksRouter(service));
  app.use(notFound);
  app.use(errorHandler); // always last
  return app;
}
