// ConfigModule and a dynamic module, for a newsletter service.
// app.env is read from the in-memory file system, just like a .env file in a real project.
import 'reflect-metadata';
import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ConfigModule, ConfigService, registerAs } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MailerModule, MailerService } from './mailer.module';

// registerAs groups related settings under one name. The factory runs once at startup.
const limitsConfig = registerAs('limits', () => ({
  maxSubscribers: Number(process.env.MAX_SUBSCRIBERS ?? 100),
  digestHour: 7,
}));

@Injectable()
class NewsletterService {
  private subscribers: string[] = [];

  constructor(private readonly config: ConfigService, private readonly mailer: MailerService) {}

  subscribe(email: string): string {
    // get() reads process.env first, then the registered namespaces. Env values are always strings.
    const max = this.config.get<number>('limits.maxSubscribers', 10);
    if (this.subscribers.length >= max) return 'list is full';
    this.subscribers.push(email);
    if (this.config.get('FEATURE_WELCOME_MAIL') === 'true') {
      return this.mailer.send(email, `Welcome to ${this.config.get('APP_NAME')}`);
    }
    return 'subscribed';
  }

  summary() {
    return {
      app: this.config.get<string>('APP_NAME'),
      port: this.config.get<number>('PORT'),
      typeofPort: typeof this.config.get('PORT'),
      digestHour: this.config.get<number>('limits.digestHour'),
      missingWithDefault: this.config.get('SMTP_HOST', 'localhost'),
      subscribers: this.subscribers.length,
    };
  }
}

@Controller('newsletter')
class NewsletterController {
  constructor(private readonly service: NewsletterService) {}

  @Get('summary')
  summary() {
    return this.service.summary();
  }
}

@Module({
  imports: [
    // isGlobal: true means ConfigService can be injected everywhere without importing ConfigModule again.
    ConfigModule.forRoot({ envFilePath: 'app.env', isGlobal: true, load: [limitsConfig] }),
    MailerModule.forRoot({ sender: 'desk@newsletter.example', dryRun: true }),
  ],
  controllers: [NewsletterController],
  providers: [NewsletterService],
})
class AppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: ['error'] });
  const service = app.get(NewsletterService);
  console.log(service.subscribe('asha@example.com'));
  console.log(service.subscribe('vikram@example.com'));

  const config = app.get(ConfigService);
  try {
    config.getOrThrow('DATABASE_URL');
  } catch (err) {
    console.log('getOrThrow ->', (err as Error).message);
  }

  await app.listen(3000);
  const res = await fetch('http://localhost:3000/newsletter/summary');
  console.log(res.status, await res.json());
  await app.close();
}

main();
