import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

async function ensureSeedUser(db, { name, email, password, role }) {
  if (!email || !password) {
    return;
  }

  const existingUser = await db
    .selectFrom('users')
    .select(['id'])
    .where('email', '=', email.toLowerCase())
    .executeTakeFirst();

  if (existingUser) {
    return;
  }

  await db
    .insertInto('users')
    .values({
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      password_hash: await bcrypt.hash(password, 10),
      role,
    })
    .execute();
}

export async function ensureAdminUser(db, env) {
  await ensureSeedUser(db, {
    name: env.ADMIN_NAME || 'TaskFlow Admin',
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
    role: 'admin',
  });
}

export async function ensureDemoUser(db, env) {
  await ensureSeedUser(db, {
    name: env.DEMO_USER_NAME || 'TaskFlow User',
    email: env.DEMO_USER_EMAIL,
    password: env.DEMO_USER_PASSWORD,
    role: 'user',
  });
}
