import type { Core } from '@strapi/strapi';

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    (globalThis as unknown as { strapi: Core.Strapi }).strapi = strapi;
  },

  bootstrap({ strapi }: { strapi: Core.Strapi }) {
    strapi.log.info('Inventory Strapi backend bootstrapped');
  },
};
