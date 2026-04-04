/**
 * Order controller — custom create implements transactional order engine + payment simulation.
 */

import { factories } from '@strapi/strapi';
import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { createOrderWithPaymentEngine, type OrderLineItem } from '../services/order-engine';

type CreateBody = {
  data?: {
    items?: OrderLineItem[];
  };
};

export default factories.createCoreController('api::order.order', ({ strapi }: { strapi: Core.Strapi }) => ({
  async create(ctx) {
    const body = ctx.request.body as CreateBody;
    const items = body?.data?.items;

    if (!items || !Array.isArray(items)) {
      throw new errors.ValidationError(
        'Missing data.items array with { productDocumentId, quantity }',
      );
    }

    for (const line of items) {
      if (!line?.productDocumentId || typeof line.quantity !== 'number' || line.quantity < 1) {
        throw new errors.ValidationError(
          'Each item must have productDocumentId and quantity >= 1',
        );
      }
    }

    const result = await createOrderWithPaymentEngine(strapi, items);

    const order = await strapi.db.query('api::order.order').findOne({
      where: { documentId: result.documentId },
    });

    ctx.body = { data: order };
  },
}));
