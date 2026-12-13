// Exception filters on a library desk API.
// Throw an exception anywhere in a request; Nest turns it into a JSON response.
// A filter lets you change that response, add logging, or handle your own error types.
import 'reflect-metadata';
import { ArgumentsHost, BadRequestException, Catch, Controller, ExceptionFilter, ForbiddenException, Get, HttpException, HttpStatus, Module, Param, UseFilters } from '@nestjs/common';
import { APP_FILTER, NestFactory } from '@nestjs/core';

// 1. A domain error that carries its own status code.
class BookUnavailableError extends HttpException {
  constructor(title: string, readonly returnDate: string) {
    super({ code: 'BOOK_UNAVAILABLE', message: `"${title}" is on loan`, returnDate }, HttpStatus.CONFLICT);
  }
}

// 2. A filter for every HttpException: adds the path and a timestamp to Nest's default body.
@Catch(HttpException)
class FriendlyHttpFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<{ url: string; method: string }>();
    const res = ctx.getResponse<{ status(code: number): { json(body: unknown): void } }>();
    const status = exception.getStatus();
    const body = exception.getResponse();
    console.log(`[filter] ${req.method} ${req.url} failed with ${status}`);
    res.status(status).json({
      status,
      path: req.url,
      timestamp: '2026-12-13T09:00:00.000Z', // fixed so the output is easy to compare
      details: typeof body === 'string' ? { message: body } : body,
    });
  }
}

// 3. A catch-all filter (no argument to @Catch) for anything that is not an HttpException.
//    Without it Nest answers 500 "Internal server error" and logs the stack.
@Catch()
class SafetyNetFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<{ status(code: number): { json(body: unknown): void } }>();
    const message = exception instanceof Error ? exception.message : 'unknown failure';
    console.log('[safety net] caught:', message);
    res.status(500).json({ status: 500, message: 'Something went wrong on our side', reference: 'ERR-2041' });
  }
}

// 4. A filter attached to one route with @UseFilters.
@Catch(HttpException)
class QuietFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<{ status(code: number): { send(body: string): void } }>();
    res.status(exception.getStatus()).send('shh');
  }
}

@Controller('books')
class BooksController {
  @Get('loaned/:title')
  loaned(@Param('title') title: string) {
    throw new BookUnavailableError(title, '2026-12-20');
  }

  @Get('restricted')
  restricted() {
    throw new ForbiddenException('Rare books room is staff only');
  }

  @Get('broken')
  broken() {
    throw new TypeError('catalogue index is corrupt');
  }

  // Method-level filter: only this route uses it, and it wins over the global ones.
  @Get('quiet')
  @UseFilters(QuietFilter)
  quiet() {
    throw new BadRequestException('too loud');
  }
}

@Module({
  controllers: [BooksController],
  providers: [
    // Register global filters as providers so they can use dependency injection.
    // The more specific filter is listed last: Nest checks filters from the end.
    { provide: APP_FILTER, useClass: SafetyNetFilter },
    { provide: APP_FILTER, useClass: FriendlyHttpFilter },
  ],
})
class AppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(3000);

  for (const path of ['/books/loaned/Godaan', '/books/restricted', '/books/broken', '/books/quiet', '/books/missing']) {
    const res = await fetch('http://localhost:3000' + path);
    console.log(path, res.status, await res.text());
  }
  await app.close();
}

main();
