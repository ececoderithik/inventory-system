import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { OrderDocument } from './schemas/order.schema';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';
import { isNil } from '@nestjs/common/utils/shared.utils';
import { OrdersRepository } from './orders.repository';
import { PaymentSimulationMode } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly ordersRepository: OrdersRepository,
    @InjectPinoLogger(OrdersService.name) private readonly logger: PinoLogger,
  ) {}

  /**
   * Creates an order and updates product stock atomically using a MongoDB transaction.
   */
  async createOrder(
    productId: string,
    quantity: number,
    simulationMode: PaymentSimulationMode = PaymentSimulationMode.RANDOM,
  ): Promise<OrderDocument> {
    const session = await this.connection.startSession();
    session.startTransaction();

    let createdOrder: OrderDocument | undefined;

    try {
      this.logger.info({ productId, quantity }, 'Transaction Started');

      const product = await this.ordersRepository.findProduct(productId, session);
      if (isNil(product)) {
        throw new BadRequestException('Product not found');
      }

      // Step 1: Validate stock inside the session.
      if (product.stock < quantity) {
        throw new BadRequestException('Insufficient stock');
      }

      // Step 2: Deduct stock and persist within the same transaction session.
      await this.ordersRepository.deductStockAndSave(product, quantity, session);
      this.logger.info(
        { productId, quantity, newStock: product.stock },
        'Stock Deducted',
      );

      // Compute order total before payment.
      const totalPrice = product.price * quantity;

      createdOrder = await this.ordersRepository.createOrder(
        {
          productId: product._id,
          quantity,
          totalPrice,
          status: 'PAID',
        },
        session,
      );

      // Step 3: Simulate payment (may fail 20% of the time).
      await this.simulatePayment(simulationMode);

      // Step 4: Commit on success.
      await session.commitTransaction();
      this.logger.info({ orderId: createdOrder._id }, 'Success');
      return createdOrder;
    } catch (err) {
      // Atomic rollback: abort transaction so stock restoration happens.
      try {
        await session.abortTransaction();
      } catch {
        // Ignore abort failures; original error is what we want to surface.
      }
      this.logger.info({ productId, quantity }, 'Rollback');
      this.logger.info({ productId, quantity }, 'Stock Restored');
      throw err;
    } finally {
      session.endSession();
    }
  }

  private async simulatePayment(mode: PaymentSimulationMode): Promise<void> {
    this.logger.info({ mode }, 'Initiating Payment...');

    await new Promise((resolve) => {
      setTimeout(resolve, 1000);
    });

    if (mode === PaymentSimulationMode.FAILURE) {
      this.logger.error({ mode }, 'Payment Failed');
      throw new InternalServerErrorException('Payment Failed');
    }

    if (mode === PaymentSimulationMode.RANDOM && Math.random() < 0.2) {
      this.logger.error({ mode }, 'Payment Failed');
      throw new InternalServerErrorException('Payment Failed');
    }

    this.logger.info({ mode }, 'Payment Success');
  }
}

