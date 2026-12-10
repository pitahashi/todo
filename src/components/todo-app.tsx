'use client';

import {
  useEffect,
  useState,
  type KeyboardEvent,
  type SubmitEvent,
} from 'react';
import {
  STORAGE_KEY,
  createLocalTodoStore,
  type LocalTodoStore,
} from '../client/local-todo-store';
import { TITLE_MAX_LENGTH, type Todo } from '../domain/todo';

const buttonBase =
  'rounded-sm border px-3 py-1 text-sm transition-colors cursor-pointer';
const secondaryButton = `${buttonBase} border-gray-300 bg-white hover:bg-gray-100`;
const dangerButton = `${buttonBase} border-red-600 bg-white text-red-600 hover:bg-red-50`;

const onModEnter =
  (action: (e: KeyboardEvent<HTMLInputElement>) => void) =>
  (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (e.metaKey || e.ctrlKey) action(e);
  };

let store: LocalTodoStore | undefined;

const getStore = (): LocalTodoStore => {
  store ??= createLocalTodoStore({ storage: window.localStorage });
  return store;
};

export const TodoApp = () => {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const run = (task: () => void) => {
    setError(null);
    try {
      task();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const reload = () => setTodos(getStore().list());

  useEffect(() => {
    run(reload);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) run(reload);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleAdd = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    run(() => {
      getStore().add(title);
      setTitle('');
      reload();
    });
  };

  const handleToggle = (todo: Todo) =>
    run(() => {
      getStore().update(todo.id, { completed: !todo.completed });
      reload();
    });

  const handleSaveEdit = (id: string) =>
    run(() => {
      getStore().update(id, { title: editingTitle });
      setEditingId(null);
      reload();
    });

  const handleDelete = (id: string) =>
    run(() => {
      getStore().remove(id);
      reload();
    });

  return (
    <section className="mt-6 flex flex-col gap-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={onModEnter((e) => e.currentTarget.form?.requestSubmit())}
          maxLength={TITLE_MAX_LENGTH}
          aria-label="新しいTODO"
          className="flex-1 rounded-sm border border-2 border-gray-400 px-2 py-1"
        />
        <button
          type="submit"
          className="rounded-sm bg-black px-3 py-1 text-sm text-white"
        >
          追加
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {todos === null ? (
        !error && <p className="text-gray-500">読み込み中…</p>
      ) : todos.length === 0 ? (
        <p className="text-gray-500">やることを追加してみよう⤴︎</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todos.map((todo) => (
            <li key={todo.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo)}
                aria-label={`${todo.title}を完了にする`}
                className="size-5 shrink-0 cursor-pointer"
              />
              {editingId === todo.id ? (
                <>
                  <input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={onModEnter(() => handleSaveEdit(todo.id))}
                    maxLength={TITLE_MAX_LENGTH}
                    aria-label="タイトルを編集"
                    className="flex-1 rounded-sm border px-2 py-1"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(todo.id)}
                    className={`${buttonBase} border-black bg-black text-white hover:bg-gray-800`}
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className={secondaryButton}
                  >
                    取消
                  </button>
                </>
              ) : (
                <>
                  <span
                    className={`flex-1 ${todo.completed ? 'text-gray-400 line-through' : ''}`}
                  >
                    {todo.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(todo.id);
                      setEditingTitle(todo.title);
                    }}
                    className={secondaryButton}
                  >
                    編集
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className={dangerButton}
                  >
                    削除
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
