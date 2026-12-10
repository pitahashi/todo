import {
  DomainError,
  applyPatch,
  createTodo,
  parsePatch,
  sortTodos,
  type Todo,
} from '../domain/todo';

export const STORAGE_KEY = 'todos:v1';

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export type LocalTodoStoreDeps = {
  storage: KeyValueStorage;
  key?: string;
  generateId?: () => string;
  now?: () => Date;
};

const isTodo = (value: unknown): value is Todo => {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    typeof record.completed === 'boolean' &&
    typeof record.createdAt === 'string'
  );
};

const parseStored = (raw: string | null): Todo[] => {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
  } catch {
    return [];
  }
};

export const createLocalTodoStore = ({
  storage,
  key = STORAGE_KEY,
  generateId = () => crypto.randomUUID(),
  now = () => new Date(),
}: LocalTodoStoreDeps) => {
  const load = (): Todo[] => parseStored(storage.getItem(key));

  const save = (todos: Todo[]): void => {
    storage.setItem(key, JSON.stringify(todos));
  };

  const findIndexOrThrow = (todos: Todo[], id: string): number => {
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      throw new DomainError('NOT_FOUND', `todo ${id} not found`);
    }
    return index;
  };

  return {
    list: (): Todo[] => sortTodos(load()),

    add: (title: unknown): Todo => {
      const todo = createTodo(title, generateId(), now());
      save([...load(), todo]);
      return todo;
    },

    update: (id: string, input: unknown): Todo => {
      const patch = parsePatch(input);
      const todos = load();
      const index = findIndexOrThrow(todos, id);
      const updated = applyPatch(todos[index]!, patch);
      save(todos.map((t, i) => (i === index ? updated : t)));
      return updated;
    },

    remove: (id: string): void => {
      const todos = load();
      const index = findIndexOrThrow(todos, id);
      save(todos.filter((_, i) => i !== index));
    },
  };
};

export type LocalTodoStore = ReturnType<typeof createLocalTodoStore>;
