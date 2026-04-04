import compress from 'koa-compress';

const gzipMiddleware = compress({
  threshold: 2048,
});

/**
 * Gzip compression for JSON and text responses.
 */
export default () => {
  return async (ctx: { status?: number; body?: unknown }, next: () => Promise<void>) => {
    await gzipMiddleware(ctx as never, next);
  };
};
