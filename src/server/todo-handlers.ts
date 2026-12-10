import { handleError, json, readJsonBody } from './http';
import type { TodoService } from './todo-service';

const paramId = (params: Record<string, string | string[]>): string => {
  const id = params.id;
  return Array.isArray(id) ? (id[0] ?? '') : (id ?? '');
};

export const createTodoHandlers = (getService: () => TodoService) => ({
  list: async (): Promise<Response> => {
    try {
      return json(await getService().list());
    } catch (error) {
      return handleError(error);
    }
  },

  create: async (req: Request): Promise<Response> => {
    try {
      const body = await readJsonBody(req);
      const title =
        typeof body === 'object' && body !== null
          ? (body as Record<string, unknown>).title
          : undefined;
      return json(await getService().add(title), 201);
    } catch (error) {
      return handleError(error);
    }
  },

  update: async (
    req: Request,
    params: Record<string, string | string[]>,
  ): Promise<Response> => {
    try {
      const body = await readJsonBody(req);
      return json(await getService().update(paramId(params), body));
    } catch (error) {
      return handleError(error);
    }
  },

  remove: async (
    _req: Request,
    params: Record<string, string | string[]>,
  ): Promise<Response> => {
    try {
      await getService().remove(paramId(params));
      return new Response(null, { status: 204 });
    } catch (error) {
      return handleError(error);
    }
  },
});
