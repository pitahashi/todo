import { DomainError } from '../domain/todo';

export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

export const errorResponse = (
  status: number,
  code: string,
  message: string,
): Response => json({ error: { code, message } }, status);

export const readJsonBody = async (req: Request): Promise<unknown> => {
  try {
    return await req.json();
  } catch {
    throw new DomainError('VALIDATION_ERROR', 'request body must be valid JSON');
  }
};

export const handleError = (error: unknown): Response => {
  if (error instanceof DomainError) {
    return errorResponse(
      error.code === 'NOT_FOUND' ? 404 : 400,
      error.code,
      error.message,
    );
  }
  console.error(error);
  return errorResponse(500, 'INTERNAL_ERROR', 'internal server error');
};
