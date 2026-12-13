// Feature modules for a warehouse: who can see whose providers.
// Rule to remember: a provider is private to its module until the module exports it,
// and another module only sees it after importing the exporting module.
import 'reflect-metadata';
import { Controller, Get, Global, Injectable, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

// ---- stock module: owns the shelf data and exports the service ------------------------
@Injectable()
class StockService {
  private shelves = [
    { sku: 'RICE-5KG', qty: 40 },
    { sku: 'DAL-1KG', qty: 8 },
    { sku: 'OIL-1L', qty: 0 },
  ];
  all() { return this.shelves; }
  lowOnStock(limit: number) { return this.shelves.filter((s) => s.qty <= limit); }
}

@Module({ providers: [StockService], exports: [StockService] })
class StockModule {}

// ---- a global module: no need to import it anywhere else ------------------------------
@Injectable()
class ClockService {
  today(): string { return '2026-12-13'; }
}

@Global()
@Module({ providers: [ClockService], exports: [ClockService] })
class ClockModule {}

// ---- purchasing module: imports StockModule, so it may inject StockService ------------
@Injectable()
class ReorderService {
  constructor(private readonly stock: StockService, private readonly clock: ClockService) {}
  draftOrder() {
    return {
      date: this.clock.today(),
      lines: this.stock.lowOnStock(10).map((s) => ({ sku: s.sku, orderQty: 50 - s.qty })),
    };
  }
}

@Controller('purchasing')
class PurchasingController {
  constructor(private readonly reorder: ReorderService) {}
  @Get('draft')
  draft() { return this.reorder.draftOrder(); }
}

@Module({ imports: [StockModule], providers: [ReorderService], controllers: [PurchasingController] })
class PurchasingModule {}

@Controller('stock')
class StockController {
  constructor(private readonly stock: StockService) {}
  @Get()
  list() { return this.stock.all(); }
}

// The root module only wires features together.
@Module({ imports: [StockModule, PurchasingModule, ClockModule], controllers: [StockController] })
class AppModule {}

// ---- the classic mistake: using a provider from a module that is not imported ---------
@Injectable()
class BrokenReport {
  constructor(private readonly stock: StockService) {}
}

@Module({ providers: [BrokenReport] }) // forgot: imports: [StockModule]
class BrokenModule {}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);

  for (const path of ['/stock', '/purchasing/draft']) {
    const res = await fetch('http://localhost:3000' + path);
    console.log(path, res.status, JSON.stringify(await res.json()));
  }
  await app.close();

  console.log('--- now the broken module ---');
  try {
    await NestFactory.create(BrokenModule, { logger: false, abortOnError: false });
  } catch (err) {
    // The first lines of Nest's message tell you the class, the missing argument and the module.
    console.log((err as Error).message.split('\n')[0]);
  }
}

main();
