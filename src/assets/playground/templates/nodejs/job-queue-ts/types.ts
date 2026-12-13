// Shared types for the job queue. Keeping them in their own file avoids circular imports.

export interface Job<T> {
  id: number;
  name: string;
  attempts: number;
  run: () => Promise<T>;
}

export interface QueueOptions {
  concurrency: number; // how many jobs may run at the same time
  maxAttempts: number; // first try + retries
  retryDelayMs: number;
}

export interface JobResult<T> {
  job: Job<T>;
  value: T;
  attempts: number;
}
