/**
 * Normalizes error responses to a unified JSON shape after handlers run.
 * Placed near the innermost middleware so `await next()` includes the route.
 */
export default () => {
  return async (ctx: {
    status: number;
    body: unknown;
    response: { status?: number };
  }, next: () => Promise<void>) => {
    await next();

    const status = ctx.status || ctx.response?.status || 404;
    if (status < 400) {
      return;
    }

    const body = ctx.body as Record<string, unknown> | string | null | undefined;

    if (body && typeof body === 'object' && 'timestamp' in body && 'status' in body && 'message' in body) {
      return;
    }

    let message = 'Request failed';
    if (body && typeof body === 'object') {
      const err = body.error as Record<string, unknown> | undefined;
      if (typeof err?.message === 'string') {
        message = err.message;
      } else if (typeof body.message === 'string') {
        message = body.message;
      }
    } else if (typeof body === 'string') {
      message = body;
    }

    ctx.body = {
      status,
      message,
      timestamp: new Date().toISOString(),
    };
  };
};
