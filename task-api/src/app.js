import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { InMemoryTaskRepository } from './modules/tasks/task.repository.js';
import { TaskService } from './modules/tasks/task.service.js';
import { createTaskController } from './modules/tasks/task.controller.js';
import { createTaskRouter } from './modules/tasks/task.routes.js';

/**
 * App factory with injectable dependencies: tests (or a future DB-backed
 * repository) can be wired in without touching the rest of the code.
 */
export const createApp = ({ taskRepository = new InMemoryTaskRepository() } = {}) => {
  const taskService = new TaskService({ taskRepository });
  const taskController = createTaskController(taskService);

  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/v1/tasks', createTaskRouter(taskController));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};
