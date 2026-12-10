import { randomUUID } from 'node:crypto';
import {
  DomainError,
  applyPatch,
  createTodo,
  parsePatch,
  sortTodos,
  type Todo,
} from '../domain/todo';
import {
  createFileTodoRepository,
  resolveDataFile,
  type TodoRepository,
} from './todo-repository';

export type TodoServiceDeps = {
  repository: TodoRepository;
  generateId?: () => string;
  now?: () => Date;
};

export const createTodoService = ({
  repository,
  generateId = randomUUID,
  now = () => new Date(),
}: TodoServiceDeps) => {
  let queue: Promise<unknown> = Promise.resolve();

  const serialize = <T>(task: () => Promise<T>): Promise<T> => {
    const result = queue.then(task, task);
    queue = result.catch(() => undefined);
    return result;
  };

  const findIndexOrThrow = (todos: Todo[], id: string): number => {
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      throw new DomainError('NOT_FOUND', `todo ${id} not found`);
    }
    return index;
  };

  return {
    list: () => serialize(async () => sortTodos(await repository.load())),

    add: (title: unknown) =>
      serialize(async () => {
        const todos = await repository.load();
        const todo = createTodo(title, generateId(), now());
        await repository.save([...todos, todo]);
        return todo;
      }),

    update: (id: string, input: unknown) =>
      serialize(async () => {
        const patch = parsePatch(input);
        const todos = await repository.load();
        const index = findIndexOrThrow(todos, id);
        const updated = applyPatch(todos[index]!, patch);
        await repository.save(todos.map((t, i) => (i === index ? updated : t)));
        return updated;
      }),

    remove: (id: string) =>
      serialize(async () => {
        const todos = await repository.load();
        const index = findIndexOrThrow(todos, id);
        await repository.save(todos.filter((_, i) => i !== index));
      }),
  };
};

export type TodoService = ReturnType<typeof createTodoService>;

let defaultService: TodoService | undefined;

export const getTodoService = (): TodoService => {
  defaultService ??= createTodoService({
    repository: createFileTodoRepository(resolveDataFile()),
  });
  return defaultService;
};
