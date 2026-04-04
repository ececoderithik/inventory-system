import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';

export type OrderLineItem = {
  productDocumentId: string;
  quantity: number;
};

/** 80% payment success rate (20% decline triggers full transaction rollback). */
const PAYMENT_SUCCESS_RATE = 0.8;

export async function createOrderWithPaymentEngine(
  strapi: Core.Strapi,
  items: OrderLineItem[],
): Promise<{ documentId: string }> {
  if (!items?.length) {
    throw new errors.ValidationError('Order must include at least one line item');
  }

  let savedDocumentId: string | undefined;

  await strapi.db.transaction(async () => {
    strapi.log.info('Order transaction started', { phase: 'order-engine', step: 'transaction_started' });

    const lineSnapshots: Array<{
      productDocumentId: string;
      quantity: number;
      unitPrice: number;
    }> = [];
    let totalAmount = 0;

    for (const line of items) {
      const product = await strapi.db.query('api::product.product').findOne({
        where: { documentId: line.productDocumentId },
      });

      if (!product) {
        throw new errors.NotFoundError(`Product not found: ${line.productDocumentId}`);
      }

      const stock = Number(product.stock ?? 0);
      if (stock < line.quantity) {
        throw new errors.ApplicationError(
          `Insufficient stock for product ${line.productDocumentId}`,
        );
      }

      const price = Number(product.price ?? 0);
      const newStock = stock - line.quantity;

      await strapi.db.query('api::product.product').update({
        where: { documentId: line.productDocumentId },
        data: { stock: newStock },
      });

      strapi.log.info('Stock deducted', {
        productDocumentId: line.productDocumentId,
        quantity: line.quantity,
        newStock,
      });

      totalAmount += price * line.quantity;
      lineSnapshots.push({
        productDocumentId: line.productDocumentId,
        quantity: line.quantity,
        unitPrice: price,
      });
    }

    const created = await strapi.db.query('api::order.order').create({
      data: {
        status: 'pending',
        items: lineSnapshots,
        totalAmount,
      },
    });

    strapi.log.info('Order record created (pending)', {
      orderId: created.id,
      documentId: created.documentId,
    });

    const paymentSucceeded = Math.random() < PAYMENT_SUCCESS_RATE;
    strapi.log.info('Payment gateway simulation', { paymentSucceeded });

    if (!paymentSucceeded) {
      strapi.log.warn('Payment failed — rolling back transaction', { orderId: created.id });
      throw new errors.ApplicationError('Payment gateway declined');
    }

    await strapi.db.query('api::order.order').update({
      where: { id: created.id },
      data: { status: 'completed' },
    });

    strapi.log.info('Payment succeeded — order marked completed', { orderId: created.id });

    savedDocumentId = String(created.documentId);
  });

  if (!savedDocumentId) {
    throw new errors.ApplicationError('Order creation failed without document id');
  }

  return { documentId: savedDocumentId };
}
