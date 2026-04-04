import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  documentation: {
    enabled: true,
    config: {
      openapi: '3.0.0',
      info: {
        version: '1.0.0',
        title: 'Inventory API',
        description: 'Enterprise Strapi inventory backend (REST prefix /v1)',
      },
      servers: [
        {
          url: `${env('STRAPI_PUBLIC_URL', 'http://localhost:1337')}/v1`,
          description: 'API server',
        },
      ],
    },
  },
});

export default config;
