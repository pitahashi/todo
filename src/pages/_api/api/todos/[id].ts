import { createTodoHandlers } from '../../../../server/todo-handlers';
import { getTodoService } from '../../../../server/todo-service';

const handlers = createTodoHandlers(getTodoService);

type ApiContext = { params: Record<string, string | string[]> };

export const PATCH = async (req: Request, ctx: ApiContext): Promise<Response> =>
  handlers.update(req, ctx.params);

export const DELETE = async (
  req: Request,
  ctx: ApiContext,
): Promise<Response> => handlers.remove(req, ctx.params);
