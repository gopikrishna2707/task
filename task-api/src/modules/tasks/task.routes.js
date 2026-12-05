import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import {
  createTaskSchema,
  updateTaskSchema,
  listTasksQuerySchema,
  idParamSchema,
} from './task.schema.js';

// Express 5 forwards rejected promises to the error handler,
// so no try/catch or asyncHandler wrapper is needed.
export const createTaskRouter = (controller) => {
  const router = Router();

  router.post('/', validate({ body: createTaskSchema }), controller.create);
  router.get('/', validate({ query: listTasksQuerySchema }), controller.list);
  router.get('/:id', validate({ params: idParamSchema }), controller.getById);
  router.patch(
    '/:id',
    validate({ params: idParamSchema, body: updateTaskSchema }),
    controller.update,
  );
  router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

  return router;
};
