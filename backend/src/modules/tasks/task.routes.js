import {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
} from './task.schemas.js';
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from './task.service.js';

export async function taskRoutes(app) {
  app.addHook('preHandler', app.authenticate);

  app.get('/', async (request) => {
    const query = taskListQuerySchema.parse(request.query);
    return listTasks(app.db, request.user, query);
  });

  app.get('/:id', async (request) => {
    return getTaskById(app.db, request.user, request.params.id);
  });

  app.post('/', async (request, reply) => {
    const payload = createTaskSchema.parse(request.body);
    const task = await createTask(app.db, request.user, payload);

    reply.code(201).send({
      task,
    });
  });

  app.patch('/:id', async (request) => {
    const payload = updateTaskSchema.parse(request.body);
    const task = await updateTask(app.db, request.user, request.params.id, payload);

    return {
      task,
    };
  });

  app.delete('/:id', async (request, reply) => {
    await deleteTask(app.db, request.user, request.params.id);
    reply.code(204).send();
  });
}
