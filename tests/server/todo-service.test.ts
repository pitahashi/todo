import { readFile } from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DomainError } from '../../src/domain/todo';
import type { TodoService } from '../../src/server/todo-service';
import { setupService } from '../helpers';

let service: TodoService;
let filePath: string;
let cleanup: () => Promise<void>;

beforeEach(async () => {
  ({ service, filePath, cleanup } = await setupService());
});

afterEach(async () => {
  await cleanup();
});

describe('TodoService', () => {
  it('データファイルが無いとき一覧は空', async () => {
    expect(await service.list()).toEqual([]);
  });

  it('追加したTODOがJSONファイルに永続化される', async () => {
    const todo = await service.add('牛乳を買う');
    const saved: unknown = JSON.parse(await readFile(filePath, 'utf8'));
    expect(saved).toEqual([todo]);
  });

  it('完了切替とタイトル編集ができる', async () => {
    const todo = await service.add('a');
    const updated = await service.update(todo.id, {
      title: 'b',
      completed: true,
    });
    expect(updated).toMatchObject({ id: todo.id, title: 'b', completed: true });
    expect(await service.list()).toEqual([updated]);
  });

  it('削除できる', async () => {
    const todo = await service.add('a');
    await service.remove(todo.id);
    expect(await service.list()).toEqual([]);
  });

  it('存在しないIDの更新・削除は NOT_FOUND', async () => {
    await expect(service.update('none', { completed: true })).rejects.toThrow(
      DomainError,
    );
    await expect(service.remove('none')).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('同時に追加しても取りこぼさない', async () => {
    await Promise.all(
      Array.from({ length: 10 }, (_, i) => service.add(`t${i}`)),
    );
    expect(await service.list()).toHaveLength(10);
  });
});
