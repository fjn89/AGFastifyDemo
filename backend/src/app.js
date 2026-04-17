import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import Fastify from 'fastify';
import { ZodError } from 'zod';
import { authRoutes } from './modules/auth/auth.routes.js';
import { taskRoutes } from './modules/tasks/task.routes.js';
import { userRoutes } from './modules/users/user.routes.js';
import { authPlugin } from './plugins/auth.js';

export function buildApp({ db, env }) {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
  });

  app.decorate('db', db);

  app.register(sensible);
  app.register(cors, {
    origin(origin, callback) {
      if (!origin || env.CORS_ORIGIN.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`), false);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.register(authPlugin, {
    jwtSecret: env.JWT_SECRET,
  });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    if (error instanceof ZodError) {
      return reply.code(400).send({
        message: 'Validation failed',
        issues: error.flatten(),
      });
    }

    return reply.code(error.statusCode ?? 500).send({
      message: error.message || 'Internal server error',
    });
  });

  app.get('/health', async () => ({ status: 'ok' }));

  app.register(
    async function apiRoutes(api) {
      api.register(authRoutes, { prefix: '/auth' });
      api.register(taskRoutes, { prefix: '/tasks' });
      api.register(userRoutes, { prefix: '/users' });
    },
    { prefix: '/api' },
  );

  return app;
}
