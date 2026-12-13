// Project: a library catalogue REST API, split the way a real Nest project is split.
//   main.ts            bootstrap
//   app.module.ts      root module
//   books/             one feature: module, controller, service, entity, DTOs
// Stays running — use the HTTP Client panel to try GET/POST/PATCH/DELETE on http://localhost:3000/api/books
import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.listen(3000);

  const url = 'http://localhost:3000/api/books';
  const json = { 'content-type': 'application/json' };
  const show = async (label: string, res: Response) => {
    const text = await res.text();
    console.log(`${label} -> ${res.status}`, text);
  };

  await show('GET list', await fetch(url));
  await show('GET one', await fetch(url + '/2'));
  await show('POST valid', await fetch(url, { method: 'POST', headers: json, body: JSON.stringify({ title: 'Train to Pakistan', author: 'Khushwant Singh', year: 1956, copies: 3 }) }));
  await show('POST invalid', await fetch(url, { method: 'POST', headers: json, body: JSON.stringify({ title: '', year: 'old', pages: 300 }) }));
  await show('PATCH partial', await fetch(url + '/1', { method: 'PATCH', headers: json, body: JSON.stringify({ copies: 7 }) }));
  await show('DELETE', await fetch(url + '/3', { method: 'DELETE' }));
  await show('GET deleted', await fetch(url + '/3'));
  await show('GET search', await fetch(url + '?author=Premchand'));
  console.log('Server is still listening on port 3000.');
}

bootstrap();
