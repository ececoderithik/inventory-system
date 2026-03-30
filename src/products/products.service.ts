import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductDocument } from './schemas/product.schema';
import { ProductsRepository, ProductLean } from './products.repository';
import { FindProductsQueryDto } from './dto/find-products-query.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async findAll(query: FindProductsQueryDto): Promise<ProductLean[]> {
    return this.productsRepository.findAll(query);
  }

  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    return this.productsRepository.create(createProductDto);
  }
}

