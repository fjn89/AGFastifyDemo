export async function userRoutes(app) {
  app.addHook('preHandler', app.authenticate);

  app.get('/', async (request, reply) => {
    if (request.user.role !== 'admin') {
      return reply.code(403).send({
        message: 'Admin access is required',
      });
    }

    const users = await app.db
      .selectFrom('users')
      .select(['id', 'name', 'email', 'role', 'created_at'])
      .orderBy('created_at', 'desc')
      .execute();

    return {
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
      })),
    };
  });
}
