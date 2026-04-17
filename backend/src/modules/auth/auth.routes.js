import { loginSchema, signUpSchema } from './auth.schemas.js';
import { createUser, getPublicUser, loginUser } from './auth.service.js';

function issueToken(app, user) {
  return app.jwt.sign({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
}

export async function authRoutes(app) {
  app.post('/signup', async (request, reply) => {
    const payload = signUpSchema.parse(request.body);
    const user = await createUser(app.db, payload);
    const token = issueToken(app, user);

    reply.code(201).send({
      token,
      user,
    });
  });

  app.post('/login', async (request) => {
    const payload = loginSchema.parse(request.body);
    const user = await loginUser(app.db, payload);
    const token = issueToken(app, user);

    return {
      token,
      user,
    };
  });

  app.get(
    '/me',
    {
      preHandler: [app.authenticate],
    },
    async (request) => {
      const user = await app.db
        .selectFrom('users')
        .selectAll()
        .where('id', '=', request.user.sub)
        .executeTakeFirstOrThrow();

      return {
        user: getPublicUser(user),
      };
    },
  );
}
