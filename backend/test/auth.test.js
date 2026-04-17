import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTestApp } from './helpers.js';

test('users can sign up and fetch their profile', async () => {
  const { app, cleanup } = await buildTestApp();

  try {
    const signupResponse = await app.inject({
      method: 'POST',
      url: '/api/auth/signup',
      payload: {
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
      },
    });

    assert.equal(signupResponse.statusCode, 201);
    const signupBody = signupResponse.json();
    assert.ok(signupBody.token);
    assert.equal(signupBody.user.email, 'jane@example.com');
    assert.equal(signupBody.user.role, 'user');

    const meResponse = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: {
        authorization: `Bearer ${signupBody.token}`,
      },
    });

    assert.equal(meResponse.statusCode, 200);
    const meBody = meResponse.json();
    assert.equal(meBody.user.name, 'Jane Doe');
  } finally {
    await cleanup();
  }
});
