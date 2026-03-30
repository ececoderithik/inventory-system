import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ClientSession } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Order, OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
  ) {}

  async findProduct(productId: string, session: ClientSession): Promise<ProductDocument | null> {
    return this.productModel.findById(productId).session(session).exec();
  }

  async deductStockAndSave(product: ProductDocument, quantity: number, session: ClientSession): Promise<void> {
    product.stock -= quantity;
    await product.save({ session });
  }

  async createOrder(data: {
    productId: ProductDocument['_id'];
    quantity: number;
    totalPrice: number;
    status: string;
  }, session: ClientSession): Promise<OrderDocument> {
    const created = new this.orderModel({
      productId: data.productId,
      quantity: data.quantity,
      totalPrice: data.totalPrice,
      status: data.status,
    });

    return created.save({ session });
  }
}

