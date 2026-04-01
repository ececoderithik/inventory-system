import { ApiProperty } from '@nestjs/swagger';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Order {
  @ApiProperty({
    description: 'MongoDB productId for the ordered product',
    example: '660f2c2f2e9b1c7c0f5f8a12',
  })
  @Prop({ type: Types.ObjectId, required: true, ref: 'Product', index: true })
  productId: Types.ObjectId;

  @ApiProperty({ example: 2, description: 'Quantity ordered' })
  @Prop({ type: Number, required: true, min: 1 })
  quantity: number;

  @ApiProperty({ example: 199.98, description: 'totalPrice = product.price * quantity' })
  @Prop({ type: Number, required: true, min: 0 })
  totalPrice: number;

  @ApiProperty({ example: 'PAID', description: 'Payment/order status' })
  @Prop({ type: String, required: true, index: true, default: 'PAID' })
  status: string;
}

export type OrderDocument = HydratedDocument<Order>;
export const OrderSchema = SchemaFactory.createForClass(Order);

