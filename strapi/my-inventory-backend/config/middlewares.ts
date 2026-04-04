import type { Core } from '@strapi/strapi';

/**
 * Enterprise middleware stack: strict security (CSP), CORS for the SPA,
 * gzip compression, then standard Strapi middlewares.
 */
const config: Core.Config.Middlewares = [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:', 'http://localhost:5173', 'http://localhost:5174'],
          'img-src': ["'self'", 'data:', 'blob:', 'https:', 'http://localhost:5173', 'http://localhost:5174'],
          'media-src': ["'self'", 'data:', 'blob:', 'https:'],
          'script-src': ["'self'", "'unsafe-inline'", 'https:'],
          'style-src': ["'self'", "'unsafe-inline'", 'https:'],
          'frame-src': ["'self'"],
          'frame-ancestors': ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    },
  },
  {
    name: 'strapi::cors',
    config: {
      origin: ['http://localhost:5173', 'http://localhost:5174'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
      credentials: true,
    },
  },
  'global::compression',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'global::unified-error',
  'strapi::public',
];

export default config;
