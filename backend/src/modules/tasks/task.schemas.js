import { z } from 'zod';

export const taskStatusSchema = z.enum(['pending', 'completed']);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  status: taskStatusSchema.optional(),
  assignedUserId: z.string().uuid().optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().max(2000).optional().or(z.literal('')),
    status: taskStatusSchema.optional(),
    assignedUserId: z.string().uuid().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const taskListQuerySchema = z.object({
  status: taskStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  assigneeId: z.string().uuid().optional(),
});
