import type { FastifyInstance } from 'fastify';
import { AppError } from './app-error.js';

export function installErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    const err = error as { statusCode?: number; validation?: unknown; code?: number; name?: string };
    let statusCode = 500;
    let message = 'Internal server error';
    if (error instanceof AppError) {
      statusCode = error.statusCode;
      message = error.message;
    } else if (err.validation || err.name === 'ValidationError' || err.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid request data';
    } else if (err.code === 11000) {
      statusCode = 409;
      message = 'A record with that unique value already exists';
    } else if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
      statusCode = err.statusCode;
      message = 'Request rejected';
    }
    if (statusCode >= 500) request.log.error({ err: error }, 'request failed');
    return reply.code(statusCode).send({ statusCode, message, requestId: request.id });
  });
  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({
      statusCode: 404,
      message: 'Route not found',
      requestId: request.id,
    })
  );
}
