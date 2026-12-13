// Testing a NestJS app without a real database or network: Test.createTestingModule.
// Three styles in one file: unit test a service, call a controller directly, hit the HTTP layer with supertest.
import 'reflect-metadata';
import { Body, Controller, Get, Inject, Injectable, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { strict as assert } from 'assert';
import request from 'supertest';

interface Order {
  id: number;
  dish: string;
  qty: number;
  total: number;
}

// The "real" repository would talk to a database. Tests replace it.
@Injectable()
class OrdersRepository {
  async save(order: Omit<Order, 'id'>): Promise<Order> {
    throw new Error('this would hit the database');
  }
  async find(id: number): Promise<Order | undefined> {
    throw new Error('this would hit the database');
  }
}

const PRICE_LIST = 'PRICE_LIST';

@Injectable()
class OrdersService {
  constructor(private readonly repo: OrdersRepository, @Inject(PRICE_LIST) private readonly prices: Record<string, number>) {}

  async place(dish: string, qty: number): Promise<Order> {
    const price = this.prices[dish];
    if (price === undefined) throw new NotFoundException(`We do not cook ${dish}`);
    return this.repo.save({ dish, qty, total: price * qty });
  }

  async get(id: number): Promise<Order> {
    const order = await this.repo.find(id);
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }
}

@Controller('orders')
class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  place(@Body() body: { dish: string; qty: number }) {
    return this.orders.place(body.dish, body.qty);
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.orders.get(id);
  }
}

// A hand-written fake: it remembers what it was asked to save.
class FakeOrdersRepository {
  saved: Order[] = [];
  async save(order: Omit<Order, 'id'>): Promise<Order> {
    const saved = { id: this.saved.length + 1, ...order };
    this.saved.push(saved);
    return saved;
  }
  async find(id: number): Promise<Order | undefined> {
    return this.saved.find((o) => o.id === id);
  }
}

async function buildModule(fake: FakeOrdersRepository) {
  return Test.createTestingModule({
    controllers: [OrdersController],
    providers: [OrdersService, OrdersRepository, { provide: PRICE_LIST, useValue: { 'veg thali': 120, 'curd rice': 80 } }],
  })
    .overrideProvider(OrdersRepository)
    .useValue(fake)
    .compile();
}

async function main(): Promise<void> {
  const fake = new FakeOrdersRepository();
  const moduleRef = await buildModule(fake);

  // 1. Unit test: ask the module for the service and call it.
  const service = moduleRef.get(OrdersService);
  const order = await service.place('veg thali', 3);
  assert.deepEqual(order, { id: 1, dish: 'veg thali', qty: 3, total: 360 });
  console.log('ok  service computes the total and saves through the repository');

  await assert.rejects(service.place('pizza', 1), /We do not cook pizza/);
  console.log('ok  unknown dishes are rejected with NotFoundException');

  // 2. Controller test: no HTTP, just a method call. Pipes and guards do not run here.
  const controller = moduleRef.get(OrdersController);
  const fetched = await controller.get(1);
  assert.equal(fetched.dish, 'veg thali');
  console.log('ok  controller.get(1) returns the saved order');

  // 3. End-to-end style: a real Nest application, requests through supertest.
  const app = moduleRef.createNestApplication();
  await app.init();

  const created = await request(app.getHttpServer()).post('/orders').send({ dish: 'curd rice', qty: 2 }).expect(201);
  console.log('ok  POST /orders ->', created.status, created.body);

  const bad = await request(app.getHttpServer()).get('/orders/abc');
  assert.equal(bad.status, 400);
  console.log('ok  GET /orders/abc ->', bad.status, bad.body.message);

  await request(app.getHttpServer()).get('/orders/99').expect(404);
  console.log('ok  GET /orders/99 -> 404');

  console.log('repository saw', fake.saved.length, 'saved orders');
  await app.close();
}

main().catch((err) => {
  console.error('test failed:', err);
  process.exitCode = 1;
});
