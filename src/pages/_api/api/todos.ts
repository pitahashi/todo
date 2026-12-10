import { createTodoHandlers } from '../../../server/todo-handlers';
import { getTodoService } from '../../../server/todo-service';

const handlers = createTodoHandlers(getTodoService);

export const GET = async (): Promise<Response> => handlers.list();

export const POST = async (req: Request): Promise<Response> =>
  handlers.create(req);
