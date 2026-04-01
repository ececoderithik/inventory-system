import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';
import { ProductsService } from '../products/products.service';
import { Order } from './schemas/order.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/schemas/user.schema';

@ApiTags('Authenticated Orders')
@ApiBearerAuth()
@Throttle({ default: { limit: 5, ttl: 60 } })
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly productsService: ProductsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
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

    await this.productsService.invalidateProductCaches();

    return order;
  }
}

