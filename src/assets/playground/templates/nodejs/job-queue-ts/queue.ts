import { EventEmitter } from 'events';
import { Job, JobResult, QueueOptions } from './types';

// A queue is an EventEmitter that also owns a list of waiting jobs and a count of running ones.
// Events: 'started' | 'done' | 'retry' | 'failed' | 'drain'
export class JobQueue<T> extends EventEmitter {
  private waiting: Job<T>[] = [];
  private running = 0;
  private retrying = 0; // jobs sleeping between attempts still count as unfinished work
  private nextId = 1;
  private readonly options: QueueOptions;

  constructor(options: Partial<QueueOptions> = {}) {
    super();
    this.options = { concurrency: 2, maxAttempts: 3, retryDelayMs: 10, ...options };
  }

  add(name: string, run: () => Promise<T>): number {
    const job: Job<T> = { id: this.nextId++, name, attempts: 0, run };
    this.waiting.push(job);
    this.pump();
    return job.id;
  }

  // Start as many waiting jobs as the concurrency limit allows.
  private pump(): void {
    while (this.running < this.options.concurrency && this.waiting.length > 0) {
      const job = this.waiting.shift() as Job<T>;
      this.running++;
      void this.execute(job);
    }
    if (this.running === 0 && this.waiting.length === 0 && this.retrying === 0) {
      this.emit('drain');
    }
  }

  private async execute(job: Job<T>): Promise<void> {
    job.attempts++;
    this.emit('started', job);
    try {
      const value = await job.run();
      const result: JobResult<T> = { job, value, attempts: job.attempts };
      this.running--;
      this.emit('done', result);
    } catch (err) {
      this.running--;
      if (job.attempts < this.options.maxAttempts) {
        this.emit('retry', job, err);
        // Re-queue after a delay. The slot stays free for other jobs in the meantime.
        this.retrying++;
        setTimeout(() => {
          this.retrying--;
          this.waiting.push(job);
          this.pump();
        }, this.options.retryDelayMs);
      } else {
        this.emit('failed', job, err);
      }
    }
    this.pump();
  }
}
