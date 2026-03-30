import { Body, Controller, Inject, Post, Get, Query } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductsService } from './products.service';
import { FindProductsQueryDto } from './dto/find-products-query.dto';

export const ALL_PRODUCTS_CACHE_KEY = 'products:list';

@ApiTags('Public Products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get products with pagination, search, and sorting' })
  @ApiResponse({ status: 200, description: 'Products returned successfully.' })
  @ApiResponse({ status: 201, description: 'Created response code is not used by this endpoint.' })
  @ApiResponse({ status: 400, description: 'Invalid pagination, search, or sort query.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many requests.' })
  async findAll(@Query() query: FindProductsQueryDto) {
    const cacheKey = `${ALL_PRODUCTS_CACHE_KEY}:page=${query.page ?? 1}:limit=${query.limit ?? 10}:name=${
      query.name ?? ''
    }:sort=${query.sort ?? '-createdAt'}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    const products = await this.productsService.findAll(query);
    await this.cacheManager.set(cacheKey, products, 60_000);
    return products;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 200, description: 'OK response code is not used by this endpoint.' })
  @ApiResponse({ status: 201, description: 'Product created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid product payload.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many requests.' })
  async create(@Body() createProductDto: CreateProductDto) {
    const created = await this.productsService.create(createProductDto);

    // Clear list caches so pagination/search/sort views are refreshed.
    await this.cacheManager.clear();

    return created;
  }
}

