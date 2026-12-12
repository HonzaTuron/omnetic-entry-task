/**
 * End-to-end tests against a real PostgreSQL (the docker-compose `db` service
 * by default; override with DATABASE_URL). Every test registers fresh users
 * with random names, so the suite can run against a database that has data.
 */
import type {INestApplication} from '@nestjs/common';
import {Test} from '@nestjs/testing';
import {randomBytes} from 'node:crypto';
import request from 'supertest';
import {AppModule} from '../src/app.module.js';
import {configureApp} from '../src/app.setup.js';
import {APP_CONFIG, type AppConfig} from '../src/config.js';

let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({imports: [AppModule]}).compile();
  app = moduleRef.createNestApplication({logger: false});
  configureApp(app, app.get<AppConfig>(APP_CONFIG));
  await app.init();
});

afterAll(async () => {
  await app?.close();
});

const uniqueName = () => `user_${randomBytes(6).toString('hex')}`;

/** A supertest agent keeps cookies between requests, like a browser. */
async function signedInAgent(username = uniqueName()) {
  const agent = request.agent(app.getHttpServer());
  await agent.post('/api/auth/register').send({username, password: 'correct horse'}).expect(201);
  return agent;
}

describe('auth', () => {
  it('registers, reads the session, logs out and logs back in', async () => {
    const username = uniqueName();
    const agent = request.agent(app.getHttpServer());

    const registered = await agent
      .post('/api/auth/register')
      .send({username, password: 'correct horse'})
      .expect(201);
    const cookie = registered.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(registered.body).toEqual({
      id: expect.any(String),
      username,
      createdAt: expect.any(String),
    });

    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);

    // Usernames are case-insensitive.
    await agent
      .post('/api/auth/login')
      .send({username: username.toUpperCase(), password: 'correct horse'})
      .expect(200);
    await agent.get('/api/auth/me').expect(200);
  });

  it('rejects a taken username regardless of case', async () => {
    const username = uniqueName();
    await signedInAgent(username);
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({username: username.toUpperCase(), password: 'correct horse'})
      .expect(409);
  });

  it('answers a wrong password and an unknown user the same way', async () => {
    const username = uniqueName();
    await signedInAgent(username);
    const server = app.getHttpServer();

    const wrongPassword = await request(server)
      .post('/api/auth/login')
      .send({username, password: 'nope nope'})
      .expect(401);
    const unknownUser = await request(server)
      .post('/api/auth/login')
      .send({username: uniqueName(), password: 'nope nope'})
      .expect(401);
    expect(wrongPassword.body).toEqual(unknownUser.body);
  });

  it('keeps todos behind a session', async () => {
    await request(app.getHttpServer()).get('/api/todos').expect(401);
    await request(app.getHttpServer()).post('/api/todos').send({title: 'x'}).expect(401);
  });

  it('rejects state-changing requests from another site (CSRF)', async () => {
    const agent = await signedInAgent();
    await agent
      .post('/api/todos')
      .set('Sec-Fetch-Site', 'cross-site')
      .set('Origin', 'https://evil.example')
      .send({title: 'forged'})
      .expect(403);
    const list = await agent.get('/api/todos').expect(200);
    expect(list.body).toHaveLength(0);
  });
});

describe('todos', () => {
  it('supports create, read, update, complete/incomplete and delete', async () => {
    const agent = await signedInAgent();

    const created = await agent
      .post('/api/todos')
      .send({title: '  Buy milk  ', description: 'Two litres'})
      .expect(201);
    expect(created.body).toMatchObject({
      key: 'ZEN00001',
      title: 'Buy milk',
      description: 'Two litres',
      completed: false,
      completedAt: null,
    });

    await agent.get('/api/todos/ZEN00001').expect(200);

    const completed = await agent.patch('/api/todos/ZEN00001').send({completed: true}).expect(200);
    expect(completed.body.completed).toBe(true);
    expect(completed.body.completedAt).toEqual(expect.any(String));

    const reopened = await agent
      .patch('/api/todos/ZEN00001')
      .send({completed: false, title: 'Buy oat milk', description: ''})
      .expect(200);
    expect(reopened.body).toMatchObject({
      title: 'Buy oat milk',
      description: null,
      completed: false,
      completedAt: null,
    });

    await agent.delete('/api/todos/ZEN00001').expect(204);
    await agent.get('/api/todos/ZEN00001').expect(404);
    await agent.delete('/api/todos/ZEN00001').expect(404);
  });

  it('validates input', async () => {
    const agent = await signedInAgent();
    await agent.post('/api/todos').send({}).expect(400);
    await agent.post('/api/todos').send({title: '   '}).expect(400);
    await agent
      .post('/api/todos')
      .send({title: 'x'.repeat(201)})
      .expect(400);
    await agent.post('/api/todos').send({title: 'ok', owner: 'someone'}).expect(400);

    await agent.post('/api/todos').send({title: 'ok'}).expect(201);
    await agent.patch('/api/todos/ZEN00001').send({title: null}).expect(400);
    await agent.patch('/api/todos/ZEN00001').send({completed: 'yes'}).expect(400);
  });

  it('issues sequential keys per user and never reuses a deleted one', async () => {
    const agent = await signedInAgent();
    for (const title of ['one', 'two', 'three']) {
      await agent.post('/api/todos').send({title}).expect(201);
    }
    await agent.delete('/api/todos/ZEN00003').expect(204);
    await agent.delete('/api/todos/ZEN00002').expect(204);

    const next = await agent.post('/api/todos').send({title: 'four'}).expect(201);
    expect(next.body.key).toBe('ZEN00004');

    const list = await agent.get('/api/todos').expect(200);
    expect(list.body.map((todo: {key: string}) => todo.key)).toEqual(['ZEN00001', 'ZEN00004']);
  });

  it('gives each of many concurrent creates its own key, without gaps', async () => {
    const agent = await signedInAgent();
    const count = 25;

    const responses = await Promise.all(
      Array.from({length: count}, (_, i) => agent.post('/api/todos').send({title: `todo ${i}`}))
    );

    expect(responses.map((response) => response.status)).toEqual(Array(count).fill(201));
    const keys = responses.map((response) => response.body.key as string).sort();
    const expected = Array.from({length: count}, (_, i) => `ZEN${String(i + 1).padStart(5, '0')}`);
    expect(keys).toEqual(expected);
  });

  it('isolates users from each other', async () => {
    const alice = await signedInAgent();
    const bob = await signedInAgent();

    await alice.post('/api/todos').send({title: 'Alice secret'}).expect(201);
    // Bob's first todo gets the same key: sequences are per user.
    const bobTodo = await bob.post('/api/todos').send({title: 'Bob todo'}).expect(201);
    expect(bobTodo.body.key).toBe('ZEN00001');

    const bobList = await bob.get('/api/todos').expect(200);
    expect(bobList.body.map((todo: {title: string}) => todo.title)).toEqual(['Bob todo']);

    // Bob cannot read, change or delete Alice's todo, only his own with the same key.
    await alice.post('/api/todos').send({title: 'Alice second'}).expect(201);
    await bob.get('/api/todos/ZEN00002').expect(404);
    await bob.patch('/api/todos/ZEN00002').send({completed: true}).expect(404);
    await bob.delete('/api/todos/ZEN00002').expect(404);

    const aliceTodo = await alice.get('/api/todos/ZEN00002').expect(200);
    expect(aliceTodo.body).toMatchObject({title: 'Alice second', completed: false});
  });
});
