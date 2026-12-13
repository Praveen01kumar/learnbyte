// A dynamic module: the importing module passes options in, the module builds its providers from them.
import { DynamicModule, Inject, Injectable, Module, InjectionToken } from '@nestjs/common';

export interface MailerOptions {
  sender: string;
  dryRun?: boolean;
}

export const MAILER_OPTIONS = 'MAILER_OPTIONS';

@Injectable()
export class MailerService {
  readonly sent: string[] = [];

  constructor(@Inject(MAILER_OPTIONS) private readonly options: MailerOptions) {}

  send(to: string, subject: string): string {
    const line = `from ${this.options.sender} to ${to}: ${subject}${this.options.dryRun ? ' (dry run)' : ''}`;
    this.sent.push(line);
    return line;
  }
}

@Module({})
export class MailerModule {
  // forRoot is just a static method that returns a module description.
  static forRoot(options: MailerOptions): DynamicModule {
    return {
      module: MailerModule,
      providers: [{ provide: MAILER_OPTIONS, useValue: options }, MailerService],
      exports: [MailerService],
    };
  }

  // forRootAsync style: build the options from other providers (here ConfigService).
  static forRootAsync(config: { useFactory: (...deps: never[]) => MailerOptions; inject?: InjectionToken[] }): DynamicModule {
    return {
      module: MailerModule,
      providers: [{ provide: MAILER_OPTIONS, useFactory: config.useFactory, inject: config.inject ?? [] }, MailerService],
      exports: [MailerService],
    };
  }
}
