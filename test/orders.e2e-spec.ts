import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import type { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { OrdersService } from '../src/orders/orders.service';
import { Product, ProductDocument } from '../src/products/schemas/product.schema';
import { AppModule } from '../src/app.module';

describe('Orders (e2e)', () => {
  let app: INestApplication;
  let ordersService: OrdersService;
  let productModel: Model<ProductDocument>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();

    ordersService = moduleFixture.get(OrdersService);
    productModel = moduleFixture.get(getModelToken(Product.name));
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /v1/orders should rollback stock when payment fails', async () => {
    // Force payment failure deterministically.
    jest
      .spyOn(ordersService as any, 'simulatePayment')
      .mockRejectedValue(new Error('Gateway timeout'));

    const createProductRes = await request(app.getHttpServer())
      .post('/v1/products')
      .send({ name: 'Product (e2e)', price: 10, stock: 10 })
      .expect(201);

    const productId = createProductRes.body._id;
    expect(productId).toBeDefined();

    await request(app.getHttpServer())
      .post('/v1/orders')
      .send({
        productId,
        quantity: 2,
      })
      .expect(500);

    const productAfter = await productModel.findById(productId).exec();
    expect(productAfter).toBeTruthy();
    expect(productAfter!.stock).toBe(10);

    await productModel.deleteOne({ _id: productId }).exec();
  });
});

