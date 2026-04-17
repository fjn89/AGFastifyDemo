import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.created_at,
  };
}

export async function createUser(db, payload) {
  const existingUser = await db
    .selectFrom('users')
    .select(['id'])
    .where('email', '=', payload.email.toLowerCase())
    .executeTakeFirst();

  if (existingUser) {
    const error = new Error('Email is already registered');
    error.statusCode = 409;
    throw error;
  }

  const user = {
    id: crypto.randomUUID(),
    name: payload.name.trim(),
    email: payload.email.toLowerCase(),
    password_hash: await bcrypt.hash(payload.password, 10),
    role: 'user',
  };

  await db.insertInto('users').values(user).execute();

  const createdUser = await db
    .selectFrom('users')
    .selectAll()
    .where('id', '=', user.id)
    .executeTakeFirstOrThrow();

  return publicUser(createdUser);
}

export async function loginUser(db, payload) {
  const user = await db
    .selectFrom('users')
    .selectAll()
    .where('email', '=', payload.email.toLowerCase())
    .executeTakeFirst();

  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(payload.password, user.password_hash);

  if (!passwordMatches) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  return publicUser(user);
}

export function getPublicUser(user) {
  return publicUser(user);
}
