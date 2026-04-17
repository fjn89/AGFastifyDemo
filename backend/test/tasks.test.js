import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { buildTestApp } from './helpers.js';

test('users can create and filter their tasks', async () => {
  const { app, db, cleanup } = await buildTestApp();

  try {
    const userId = crypto.randomUUID();
    await db
      .insertInto('users')
      .values({
        id: userId,
        name: 'Task User',
        email: 'task@example.com',
        password_hash: await bcrypt.hash('password123', 10),
        role: 'user',
      })
      .execute();

    const token = app.jwt.sign({
      sub: userId,
      email: 'task@example.com',
      role: 'user',
      name: 'Task User',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        title: 'Write documentation',
      },
    });

    assert.equal(createResponse.statusCode, 201);

    await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        title: 'Ship feature',
        status: 'completed',
      },
    });

    const filteredResponse = await app.inject({
      method: 'GET',
      url: '/api/tasks?status=completed&page=1&pageSize=5',
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    assert.equal(filteredResponse.statusCode, 200);
    const body = filteredResponse.json();
    assert.equal(body.items.length, 1);
    assert.equal(body.items[0].status, 'completed');
    assert.equal(body.meta.total, 1);
  } finally {
    await cleanup();
  }
});

test('users can toggle a task status', async () => {
  const { app, db, cleanup } = await buildTestApp();

  try {
    const userId = crypto.randomUUID();
    await db
      .insertInto('users')
      .values({
        id: userId,
        name: 'Toggle User',
        email: 'toggle@example.com',
        password_hash: await bcrypt.hash('password123', 10),
        role: 'user',
      })
      .execute();

    const token = app.jwt.sign({
      sub: userId,
      email: 'toggle@example.com',
      role: 'user',
      name: 'Toggle User',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        title: 'Toggle me',
        status: 'pending',
      },
    });

    const createdTask = createResponse.json().task;

    const updateResponse = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${createdTask.id}`,
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        status: 'completed',
      },
    });

    assert.equal(updateResponse.statusCode, 200);
    assert.equal(updateResponse.json().task.status, 'completed');

    const persistedTask = await db
      .selectFrom('tasks')
      .select(['status'])
      .where('id', '=', createdTask.id)
      .executeTakeFirstOrThrow();

    assert.equal(persistedTask.status, 'completed');
  } finally {
    await cleanup();
  }
});

test('users can delete their task', async () => {
  const { app, db, cleanup } = await buildTestApp();

  try {
    const userId = crypto.randomUUID();
    await db
      .insertInto('users')
      .values({
        id: userId,
        name: 'Delete User',
        email: 'delete@example.com',
        password_hash: await bcrypt.hash('password123', 10),
        role: 'user',
      })
      .execute();

    const token = app.jwt.sign({
      sub: userId,
      email: 'delete@example.com',
      role: 'user',
      name: 'Delete User',
    });

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        title: 'Delete me',
      },
    });

    const createdTask = createResponse.json().task;

    const deleteResponse = await app.inject({
      method: 'DELETE',
      url: `/api/tasks/${createdTask.id}`,
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    assert.equal(deleteResponse.statusCode, 204);

    const persistedTask = await db
      .selectFrom('tasks')
      .select(['id'])
      .where('id', '=', createdTask.id)
      .executeTakeFirst();

    assert.equal(persistedTask, undefined);
  } finally {
    await cleanup();
  }
});

test('cors preflight allows patch requests for tasks', async () => {
  const { app, cleanup } = await buildTestApp();

  try {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/api/tasks/123',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'PATCH',
        'access-control-request-headers': 'content-type, authorization',
      },
    });

    assert.equal(response.statusCode, 204);
    assert.equal(
      response.headers['access-control-allow-methods'],
      'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
    );
    assert.equal(
      response.headers['access-control-allow-headers'],
      'Content-Type, Authorization',
    );
  } finally {
    await cleanup();
  }
});

test('cors preflight allows 127.0.0.1 frontend origins', async () => {
  const { app, cleanup } = await buildTestApp();

  try {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/api/tasks/123',
      headers: {
        origin: 'http://127.0.0.1:5173',
        'access-control-request-method': 'PATCH',
        'access-control-request-headers': 'content-type, authorization',
      },
    });

    assert.equal(response.statusCode, 204);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'http://127.0.0.1:5173',
    );
  } finally {
    await cleanup();
  }
});
