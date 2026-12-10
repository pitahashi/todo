import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Todo } from '../domain/todo';

export type TodoRepository = {
  load: () => Promise<Todo[]>;
  save: (todos: Todo[]) => Promise<void>;
};

export const resolveDataFile = (): string =>
  resolve(process.env.TODO_DATA_FILE ?? 'data/todos.json');

export const createFileTodoRepository = (filePath: string): TodoRepository => ({
  load: async () => {
    try {
      const raw = await readFile(filePath, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error(`invalid data file: ${filePath}`);
      }
      return parsed as Todo[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  },
  save: async (todos) => {
    await mkdir(dirname(filePath), { recursive: true });
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(tmpPath, JSON.stringify(todos, null, 2), 'utf8');
    await rename(tmpPath, filePath);
  },
});
