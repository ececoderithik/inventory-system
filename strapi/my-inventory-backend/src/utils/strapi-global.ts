import type { Core } from '@strapi/strapi';

export function getStrapiGlobal(): Core.Strapi {
  const g = globalThis as unknown as { strapi?: Core.Strapi };
  if (!g.strapi) {
    throw new Error('Strapi instance not registered on globalThis');
  }
  return g.strapi;
}
