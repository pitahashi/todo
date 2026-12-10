import { beforeEach, describe, expect, it } from 'vitest';
import { DomainError } from '../../src/domain/todo';
import {
  STORAGE_KEY,
  createLocalTodoStore,
  type KeyValueStorage,
  type LocalTodoStore,
} from '../../src/client/local-todo-store';

const createMemoryStorage = (): KeyValueStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
};

let storage: ReturnType<typeof createMemoryStorage>;
let store: LocalTodoStore;

beforeEach(() => {
  storage = createMemoryStorage();
  let seq = 0;
  let clock = Date.parse('2026-12-10T00:00:00.000Z');
  store = createLocalTodoStore({
    storage,
    generateId: () => `id-${++seq}`,
    now: () => new Date(clock++),
  });
});

describe('LocalTodoStore', () => {
  it('保存データが無いとき一覧は空', () => {
    expect(store.list()).toEqual([]);
  });

  it('追加したTODOがlocalStorageに保存される', () => {
    const todo = store.add('牛乳を買う');
    expect(JSON.parse(storage.data.get(STORAGE_KEY)!)).toEqual([todo]);
  });

  it('同じストレージを使う別インスタンスから読める', () => {
    const todo = store.add('a');
    expect(createLocalTodoStore({ storage }).list()).toEqual([todo]);
  });

  it('完了切替とタイトル編集ができる', () => {
    const todo = store.add('a');
    const updated = store.update(todo.id, { title: 'b', completed: true });
    expect(updated).toMatchObject({ id: todo.id, title: 'b', completed: true });
    expect(store.list()).toEqual([updated]);
  });

  it('削除できる', () => {
    const todo = store.add('a');
    store.remove(todo.id);
    expect(store.list()).toEqual([]);
  });

  it('不正なタイトルは VALIDATION_ERROR で保存しない', () => {
    expect(() => store.add('   ')).toThrow(DomainError);
    expect(storage.data.has(STORAGE_KEY)).toBe(false);
  });

  it('存在しないIDの更新・削除は NOT_FOUND', () => {
    expect(() => store.update('none', { completed: true })).toThrow(
      DomainError,
    );
    expect(() => store.remove('none')).toThrow(
      expect.objectContaining({ code: 'NOT_FOUND' }),
    );
  });

  it('壊れた保存データは空として扱う', () => {
    storage.setItem(STORAGE_KEY, '{broken');
    expect(store.list()).toEqual([]);
  });

  it('形式が不正な要素は除外する', () => {
    const todo = store.add('a');
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify([todo, { id: 1 }, null, 'x']),
    );
    expect(store.list()).toEqual([todo]);
  });
});
