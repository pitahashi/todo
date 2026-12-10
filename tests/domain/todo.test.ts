import { describe, expect, it } from 'vitest';
import {
  DomainError,
  TITLE_MAX_LENGTH,
  applyPatch,
  createTodo,
  normalizeTitle,
  parsePatch,
  sortTodos,
  type Todo,
} from '../../src/domain/todo';

const base: Todo = {
  id: 'a',
  title: 'task',
  completed: false,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('normalizeTitle', () => {
  it('前後の空白を除去する', () => {
    expect(normalizeTitle('  買い物  ')).toBe('買い物');
  });

  it.each([[''], ['   '], [123], [null], [undefined]])(
    '不正な値 %j は VALIDATION_ERROR',
    (input) => {
      expect(() => normalizeTitle(input)).toThrow(DomainError);
    },
  );

  it(`${TITLE_MAX_LENGTH}文字までは許可し、超えると拒否する`, () => {
    expect(normalizeTitle('a'.repeat(TITLE_MAX_LENGTH))).toHaveLength(
      TITLE_MAX_LENGTH,
    );
    expect(() => normalizeTitle('a'.repeat(TITLE_MAX_LENGTH + 1))).toThrow(
      DomainError,
    );
  });
});

describe('createTodo', () => {
  it('未完了で作成され createdAt はISO文字列', () => {
    const todo = createTodo(' x ', 'id1', new Date('2026-12-10T00:00:00Z'));
    expect(todo).toEqual({
      id: 'id1',
      title: 'x',
      completed: false,
      createdAt: '2026-12-10T00:00:00.000Z',
    });
  });
});

describe('parsePatch', () => {
  it('title と completed を受け付ける', () => {
    expect(parsePatch({ title: ' y ', completed: true })).toEqual({
      title: 'y',
      completed: true,
    });
  });

  it.each([[{}], [null], [[]], [{ completed: 'yes' }], [{ title: '' }]])(
    '不正なパッチ %j は拒否する',
    (input) => {
      expect(() => parsePatch(input)).toThrow(DomainError);
    },
  );
});

describe('applyPatch', () => {
  it('指定した項目だけ更新する', () => {
    expect(applyPatch(base, { completed: true })).toEqual({
      ...base,
      completed: true,
    });
  });
});

describe('sortTodos', () => {
  it('createdAt 昇順に並べる', () => {
    const later = { ...base, id: 'b', createdAt: '2026-02-01T00:00:00.000Z' };
    expect(sortTodos([later, base]).map((t) => t.id)).toEqual(['a', 'b']);
  });
});
