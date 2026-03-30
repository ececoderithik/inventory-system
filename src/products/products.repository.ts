import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { FindProductsQueryDto } from './dto/find-products-query.dto';

// Keep return types simple: Mongoose `.lean()` returns plain objects.
export type ProductLean = Record<string, unknown>;

@Injectable()
export class ProductsRepository {
  constructor(@InjectModel(Product.name) private readonly productModel: Model<ProductDocument>) {}

  async findAll(query: FindProductsQueryDto): Promise<ProductLean[]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter = query.name
      ? {
          name: { $regex: query.name, $options: 'i' },
        }
      : {};

    const sortByMap: Record<NonNullable<FindProductsQueryDto['sort']>, Record<string, 1 | -1>> = {
      price: { price: 1 },
      '-price': { price: -1 },
      createdAt: { createdAt: 1 },
      '-createdAt': { createdAt: -1 },
    };

    const sort = sortByMap[query.sort ?? '-createdAt'];

    return this.productModel.find(filter).sort(sort).skip(skip).limit(limit).lean().exec() as any;
  }

  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    const createdProduct = new this.productModel(createProductDto);
    return createdProduct.save();
  }
}

