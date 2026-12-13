// Providers and dependency injection with a library lending desk.
// No HTTP here: createApplicationContext builds the DI container and gives it back to you.
import 'reflect-metadata';
import { Inject, Injectable, Module, Optional, Scope, OnModuleInit, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { ModuleRef, NestFactory } from '@nestjs/core';

// Tokens that are not classes need a name. Strings work, Symbols are safer in big apps.
const LIBRARY_CONFIG = 'LIBRARY_CONFIG';
const FINE_POLICY = Symbol('FINE_POLICY');

interface LibraryConfig {
  loanDays: number;
  finePerDay: number;
}

interface FinePolicy {
  fineFor(daysLate: number): number;
}

// 1. Plain class provider. Nest reads the constructor types (emitDecoratorMetadata) and injects them.
@Injectable()
class BookRepository implements OnModuleInit {
  private books = new Map<string, number>([['Godaan', 2], ['Malgudi Days', 1]]);

  onModuleInit(): void {
    console.log('[hook] BookRepository.onModuleInit - copies available:', this.books.size);
  }

  take(title: string): boolean {
    const left = this.books.get(title) ?? 0;
    if (left === 0) return false;
    this.books.set(title, left - 1);
    return true;
  }
}

// 2. Transient scope: every consumer gets its own instance instead of the shared singleton.
@Injectable({ scope: Scope.TRANSIENT })
class SlipNumberGenerator {
  private static created = 0;
  readonly instanceNo = ++SlipNumberGenerator.created;
  private counter = 0;
  next(): string {
    return `SLIP-${this.instanceNo}-${++this.counter}`;
  }
}

// 3. Class with injected tokens, one of them optional.
@Injectable()
class LendingDesk implements OnApplicationBootstrap, OnModuleDestroy {
  constructor(
    private readonly repo: BookRepository,
    private readonly slips: SlipNumberGenerator,
    @Inject(LIBRARY_CONFIG) private readonly config: LibraryConfig,
    @Inject(FINE_POLICY) private readonly policy: FinePolicy,
    @Optional() @Inject('REMINDER_SERVICE') private readonly reminders?: { send(msg: string): void },
  ) {}

  lend(title: string): string {
    if (!this.repo.take(title)) return `${title}: no copy left`;
    const slip = this.slips.next();
    this.reminders?.send(`Return ${title} within ${this.config.loanDays} days`);
    return `${title}: lent on ${slip}`;
  }

  fineAfter(days: number): number {
    return this.policy.fineFor(days);
  }

  onApplicationBootstrap(): void {
    console.log('[hook] LendingDesk.onApplicationBootstrap - everything is wired');
  }

  onModuleDestroy(): void {
    console.log('[hook] LendingDesk.onModuleDestroy - closing the desk');
  }
}

@Module({
  providers: [
    BookRepository,
    SlipNumberGenerator,
    LendingDesk,
    // useValue: a ready-made object or primitive.
    { provide: LIBRARY_CONFIG, useValue: { loanDays: 14, finePerDay: 2 } satisfies LibraryConfig },
    // useFactory: build the value yourself, and inject what the factory needs.
    {
      provide: FINE_POLICY,
      useFactory: (config: LibraryConfig): FinePolicy => ({ fineFor: (daysLate) => daysLate * config.finePerDay }),
      inject: [LIBRARY_CONFIG],
    },
    // useExisting: a second name for a provider that already exists.
    { provide: 'DESK', useExisting: LendingDesk },
  ],
})
class AppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });

  const desk = app.get(LendingDesk);
  console.log(desk.lend('Godaan'));
  console.log(desk.lend('Malgudi Days'));
  console.log(desk.lend('Malgudi Days'));
  console.log('fine after 5 late days:', desk.fineAfter(5));

  // The alias points at the same singleton.
  console.log('DESK is the same object as LendingDesk:', app.get('DESK') === desk);

  // Singletons are shared, transient providers are not.
  const repoA = app.get(BookRepository);
  const repoB = app.get(ModuleRef).get(BookRepository);
  console.log('same repository instance:', repoA === repoB);
  const slipA = await app.resolve(SlipNumberGenerator);
  const slipB = await app.resolve(SlipNumberGenerator);
  console.log('two resolved slip generators are different:', slipA !== slipB, slipA.next(), slipB.next());

  await app.close();
}

main();
