import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class Product {
  @Prop({ type: String, index: true, trim: true })
  name: string;

  @Prop({ type: Number })
  price: number;

  @Prop({ type: Number, min: 0 })
  stock: number;
}

export type ProductDocument = HydratedDocument<Product>;
export const ProductSchema = SchemaFactory.createForClass(Product);

