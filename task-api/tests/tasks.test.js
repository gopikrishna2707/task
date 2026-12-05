import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Tasks API', () => {
  let api;
  beforeEach(() => {
    api = request(createApp()); // fresh in-memory store per test
  });

  const createTask = (body = { title: 'Write tests' }) =>
    api.post('/api/v1/tasks').send(body);

  test('POST creates a task with defaults', async () => {
    const res = await createTask();
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'todo');
    assert.match(res.headers.location, /\/api\/v1\/tasks\/.+/);
  });

  test('POST rejects invalid and unknown fields', async () => {
    const res = await createTask({ title: '', admin: true });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  test('GET /:id returns the task, 404 when missing', async () => {
    const { body } = await createTask();
    const ok = await api.get(`/api/v1/tasks/${body.data.id}`);
    assert.equal(ok.status, 200);

    const missing = await api.get('/api/v1/tasks/6f1b9c2e-0000-4000-8000-000000000000');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'NOT_FOUND');
  });

  test('GET /:id with a non-uuid id is a 400', async () => {
    const res = await api.get('/api/v1/tasks/abc');
    assert.equal(res.status, 400);
  });

  test('GET list supports filtering and pagination', async () => {
    await createTask({ title: 'A', status: 'done' });
    await createTask({ title: 'B' });
    await createTask({ title: 'C' });

    const done = await api.get('/api/v1/tasks?status=done');
    assert.equal(done.body.data.length, 1);

    const page = await api.get('/api/v1/tasks?limit=2&page=2');
    assert.equal(page.body.data.length, 1);
    assert.equal(page.body.meta.total, 3);
    assert.equal(page.body.meta.totalPages, 2);
  });

  test('PATCH updates only the given fields', async () => {
    const { body } = await createTask();
    const res = await api.patch(`/api/v1/tasks/${body.data.id}`).send({ status: 'done' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'done');
    assert.equal(res.body.data.title, 'Write tests');
  });

  test('PATCH with an empty body is a 400', async () => {
    const { body } = await createTask();
    const res = await api.patch(`/api/v1/tasks/${body.data.id}`).send({});
    assert.equal(res.status, 400);
  });

  test('DELETE removes the task (204), then 404', async () => {
    const { body } = await createTask();
    const del = await api.delete(`/api/v1/tasks/${body.data.id}`);
    assert.equal(del.status, 204);
    const again = await api.delete(`/api/v1/tasks/${body.data.id}`);
    assert.equal(again.status, 404);
  });

  test('malformed JSON is a 400, unknown route a 404', async () => {
    const bad = await api
      .post('/api/v1/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    assert.equal(bad.status, 400);

    const nope = await api.get('/nope');
    assert.equal(nope.status, 404);
  });
});
