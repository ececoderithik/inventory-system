import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Throttle } from '@nestjs/throttler';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';
import { ALL_PRODUCTS_CACHE_KEY } from '../products/products.controller';
import { Order } from './schemas/order.schema';

@ApiTags('Authenticated Orders')
@ApiBearerAuth()
@Throttle({ default: { limit: 5, ttl: 60 } })
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create order and deduct product stock atomically' })
  @ApiResponse({ status: 200, description: 'OK response code is not used by this endpoint.' })
  @ApiResponse({ status: 201, description: 'Order created successfully.', type: Order })
  @ApiResponse({ status: 400, description: 'Insufficient stock or invalid request.' })
  @ApiResponse({ status: 500, description: 'Payment simulation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many requests.' })
  async create(@Body() createOrderDto: CreateOrderDto) {
    const order = await this.ordersService.createOrder(
      createOrderDto.productId,
      createOrderDto.quantity,
      createOrderDto.simulationMode,
    );

    // Invalidate products list cache so inventory numbers stay fresh.
    await this.cacheManager.del(ALL_PRODUCTS_CACHE_KEY);

    return order;
  }
}

