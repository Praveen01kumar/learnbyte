// Interceptors for a ride-sharing fare API: timing, response shaping, caching and timeouts.
// An interceptor wraps the route handler. next.handle() is an RxJS Observable of the handler's
// result, so you can run code before it, change the result after it, or skip the handler entirely.
import 'reflect-metadata';
import { CallHandler, Controller, ExecutionContext, Get, Injectable, MiddlewareConsumer, Module, NestInterceptor, NestMiddleware, NestModule, Param, PipeTransform, RequestTimeoutException, UseGuards, UseInterceptors, UsePipes, CanActivate } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap, timeout } from 'rxjs/operators';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const trace: string[] = [];

// 1. Timing: code before next.handle() runs first, tap() runs when the handler has answered.
@Injectable()
class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();
    const req = context.switchToHttp().getRequest<{ method: string; url: string }>();
    trace.push('interceptor: before');
    return next.handle().pipe(
      tap(() => {
        trace.push('interceptor: after');
        console.log(`[timing] ${req.method} ${req.url} finished, slow=${Date.now() - started >= 30}`);
      }),
    );
  }
}

// 2. Shape every successful response the same way.
@Injectable()
class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => ({ ok: true, data })));
  }
}

// 3. Cache: return a different observable and the handler never runs.
@Injectable()
class CacheInterceptor implements NestInterceptor {
  private store = new Map<string, unknown>();
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const key = context.switchToHttp().getRequest<{ url: string }>().url;
    if (this.store.has(key)) {
      console.log('[cache] hit for', key);
      return of(this.store.get(key));
    }
    return next.handle().pipe(tap((result) => this.store.set(key, result)));
  }
}

// 4. Timeout: turn RxJS's TimeoutError into a proper HTTP error.
@Injectable()
class TimeoutInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      timeout(60),
      catchError((err) => (err instanceof Error && err.name === 'TimeoutError' ? throwError(() => new RequestTimeoutException('Fare service took too long')) : throwError(() => err))),
    );
  }
}

// The other pieces, only here to print the order in which Nest calls everything.
function traceMiddleware(_req: unknown, _res: unknown, next: () => void): void {
  trace.push('middleware');
  next();
}

@Injectable()
class TraceGuard implements CanActivate {
  canActivate(): boolean {
    trace.push('guard');
    return true;
  }
}

class TracePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    trace.push('pipe');
    return value;
  }
}

@Controller('fares')
class FaresController {
  private calls = 0;

  @Get('estimate/:km')
  @UseInterceptors(EnvelopeInterceptor, TimingInterceptor)
  async estimate(@Param('km') km: string) {
    await sleep(35);
    return { km: Number(km), fare: 40 + Number(km) * 12 };
  }

  @Get('surge')
  @UseInterceptors(CacheInterceptor)
  surge() {
    this.calls += 1;
    return { multiplier: 1.4, computedTimes: this.calls };
  }

  @Get('slow')
  @UseInterceptors(TimeoutInterceptor)
  async slow() {
    await sleep(120);
    return { fare: 999 };
  }

  @Get('trace/:id')
  @UseGuards(TraceGuard)
  @UseInterceptors(TimingInterceptor)
  @UsePipes(TracePipe)
  traced(@Param('id') id: string) {
    trace.push('handler');
    return { id };
  }
}

@Module({ controllers: [FaresController], providers: [TraceGuard] })
class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(traceMiddleware).forRoutes('fares/trace');
  }
}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(3000);
  const get = async (path: string) => {
    const res = await fetch('http://localhost:3000' + path);
    console.log(path, res.status, await res.text());
  };

  await get('/fares/estimate/8');
  await get('/fares/surge');
  await get('/fares/surge'); // answered from the cache, computedTimes stays 1
  await get('/fares/slow');
  trace.length = 0; // keep only the steps of this one request
  await get('/fares/trace/7');
  console.log('order of execution:', trace.join(' -> '));

  await app.close();
}

main();
