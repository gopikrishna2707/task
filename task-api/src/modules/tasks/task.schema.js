import { z } from 'zod';

export const TASK_STATUSES = ['todo', 'in_progress', 'done'];
const status = z.enum(TASK_STATUSES);

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().max(1000);

export const idParamSchema = z.object({ id: z.string().uuid() });

export const createTaskSchema = z
  .object({
    title,
    description: description.optional(),
    status: status.default('todo'),
  })
  .strict(); // reject unknown fields instead of silently dropping them

export const updateTaskSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    status: status.optional(),
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, {
    message: 'At least one field must be provided',
  });

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: status.optional(),
  search: z.string().trim().min(1).optional(),
});
