export const TITLE_MAX_LENGTH = 100;

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

export type TodoPatch = {
  title?: string;
  completed?: boolean;
};

export type DomainErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND';

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}

export const normalizeTitle = (input: unknown): string => {
  if (typeof input !== 'string') {
    throw new DomainError('VALIDATION_ERROR', 'title must be a string');
  }
  const title = input.trim();
  if (title.length === 0) {
    throw new DomainError('VALIDATION_ERROR', 'title must not be empty');
  }
  if (title.length > TITLE_MAX_LENGTH) {
    throw new DomainError(
      'VALIDATION_ERROR',
      `title must be at most ${TITLE_MAX_LENGTH} characters`,
    );
  }
  return title;
};

export const parsePatch = (input: unknown): TodoPatch => {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new DomainError('VALIDATION_ERROR', 'body must be an object');
  }
  const record = input as Record<string, unknown>;
  const patch: TodoPatch = {};
  if ('title' in record) {
    patch.title = normalizeTitle(record.title);
  }
  if ('completed' in record) {
    if (typeof record.completed !== 'boolean') {
      throw new DomainError('VALIDATION_ERROR', 'completed must be a boolean');
    }
    patch.completed = record.completed;
  }
  if (patch.title === undefined && patch.completed === undefined) {
    throw new DomainError(
      'VALIDATION_ERROR',
      'at least one of title or completed is required',
    );
  }
  return patch;
};

export const createTodo = (
  title: unknown,
  id: string,
  now: Date,
): Todo => ({
  id,
  title: normalizeTitle(title),
  completed: false,
  createdAt: now.toISOString(),
});

export const applyPatch = (todo: Todo, patch: TodoPatch): Todo => ({
  ...todo,
  ...(patch.title !== undefined ? { title: patch.title } : {}),
  ...(patch.completed !== undefined ? { completed: patch.completed } : {}),
});

export const sortTodos = (todos: readonly Todo[]): Todo[] =>
  [...todos].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
