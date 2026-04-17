import fastifyJwt from '@fastify/jwt';
import fp from 'fastify-plugin';

export const authPlugin = fp(async function authPlugin(fastify, options) {
  await fastify.register(fastifyJwt, {
    secret: options.jwtSecret,
  });

  fastify.decorate('authenticate', async function authenticate(request, reply) {
    try {
      await request.jwtVerify();
    } catch (error) {
      reply.send(error);
    }
  });
});
