import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createFileTodoRepository } from '../src/server/todo-repository';
import { createTodoService } from '../src/server/todo-service';

export const setupService = async () => {
  const dir = await mkdtemp(join(tmpdir(), 'todo-test-'));
  const filePath = join(dir, 'todos.json');
  let seq = 0;
  let clock = Date.parse('2026-12-10T00:00:00.000Z');
  const service = createTodoService({
    repository: createFileTodoRepository(filePath),
    generateId: () => `id-${++seq}`,
    now: () => new Date(clock++),
  });
  const cleanup = () => rm(dir, { recursive: true, force: true });
  return { service, filePath, cleanup };
};
