import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTodoHandlers } from '../../src/server/todo-handlers';
import type { TodoService } from '../../src/server/todo-service';
import { setupService } from '../helpers';

let service: TodoService;
let cleanup: () => Promise<void>;
let handlers: ReturnType<typeof createTodoHandlers>;

const jsonRequest = (method: string, body: unknown) =>
  new Request('http://localhost/api/todos', {
    method,
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

beforeEach(async () => {
  ({ service, cleanup } = await setupService());
  handlers = createTodoHandlers(() => service);
});

afterEach(async () => {
  await cleanup();
});

describe('GET /api/todos', () => {
  it('200 で配列を返す', async () => {
    const res = await handlers.list();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });
});

describe('POST /api/todos', () => {
  it('201 で作成したTODOを返す', async () => {
    const res = await handlers.create(jsonRequest('POST', { title: 'a' }));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ title: 'a', completed: false });
  });

  it.each([[{ title: '' }], [{}], ['not json']])(
    '不正なボディ %j は 400',
    async (body) => {
      const res = await handlers.create(jsonRequest('POST', body));
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({
        error: { code: 'VALIDATION_ERROR' },
      });
    },
  );
});

describe('PATCH /api/todos/{id}', () => {
  it('200 で更新後のTODOを返す', async () => {
    const todo = await service.add('a');
    const res = await handlers.update(jsonRequest('PATCH', { completed: true }), {
      id: todo.id,
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ id: todo.id, completed: true });
  });

  it('存在しないIDは 404', async () => {
    const res = await handlers.update(jsonRequest('PATCH', { completed: true }), {
      id: 'none',
    });
    expect(res.status).toBe(404);
    expect(await res.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });

  it('不正なボディは 400', async () => {
    const todo = await service.add('a');
    const res = await handlers.update(jsonRequest('PATCH', { completed: 1 }), {
      id: todo.id,
    });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/todos/{id}', () => {
  it('204 で本文なし', async () => {
    const todo = await service.add('a');
    const res = await handlers.remove(
      new Request('http://localhost', { method: 'DELETE' }),
      { id: todo.id },
    );
    expect(res.status).toBe(204);
    expect(await res.text()).toBe('');
  });

  it('存在しないIDは 404', async () => {
    const res = await handlers.remove(
      new Request('http://localhost', { method: 'DELETE' }),
      { id: 'none' },
    );
    expect(res.status).toBe(404);
  });
});
