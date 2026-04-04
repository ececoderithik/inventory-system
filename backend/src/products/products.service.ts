import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductDocument } from './schemas/product.schema';
import { ProductsRepository, ProductLean } from './products.repository';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { REDIS_CLIENT } from '../redis/redis.constants';

const PRODUCTS_KEY_PREFIX = 'products:';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @InjectPinoLogger(ProductsService.name) private readonly logger: PinoLogger,
  ) {}

  /**
   * Normalizes query so cache keys are stable for the same logical request.
   */
  private normalizeQuery(query: FindProductsQueryDto) {
    return {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      name: query.name ?? '',
      sort: query.sort ?? '-createdAt',
    };
  }

  /**
   * Cache-aside: Redis GET → parse JSON on hit; on miss load DB → SET EX 60.
   * Response includes `source` temporarily for verification (remove later).
   */
  async getProducts(queryDto: FindProductsQueryDto): Promise<{
    source: 'cache' | 'db';
    data: ProductLean[];
  }> {
    const normalized = this.normalizeQuery(queryDto);
    const cacheKey = `products:${JSON.stringify(normalized)}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      this.logger.debug({ cacheKey }, 'CACHE HIT');
      return {
        source: 'cache',
        data: JSON.parse(cached) as ProductLean[],
      };
    }

    this.logger.debug({ cacheKey }, 'CACHE MISS');
    const data = await this.productsRepository.findAll(queryDto);
    await this.redis.set(cacheKey, JSON.stringify(data), 'EX', 60);
    return { source: 'db', data };
  }

  async create(createProductDto: CreateProductDto): Promise<ProductDocument> {
    const created = await this.productsRepository.create(createProductDto);
    await this.invalidateProductCaches();
    return created;
  }

  /**
   * Removes all list/query caches (pagination, search, sort). Redis has no native DEL by pattern.
   */
  async invalidateProductCaches(): Promise<void> {
    let cursor = '0';
    do {
      const [nextCursor, keys] = await this.redis.scan(
        cursor,
        'MATCH',
        `${PRODUCTS_KEY_PREFIX}*`,
        'COUNT',
        100,
      );
      cursor = nextCursor;
      if (keys.length > 0) {
        await this.redis.unlink(...keys);
      }
    } while (cursor !== '0');
  }
}
