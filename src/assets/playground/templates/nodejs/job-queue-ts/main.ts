// Mini project: a job queue with EventEmitter and async workers (TypeScript, ES module imports).
// Scenario: a parcel depot sends label printing jobs to a limited number of printers.
// Two printers run at once; a job that throws is retried a couple of times before it is given up on.

import { JobQueue } from './queue';
import { Job, JobResult } from './types';

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
// Timings differ from machine to machine, so the log shows a step counter instead of clock times.
let step = 0;
const n = (): string => String(++step).padStart(2, '0');

const queue = new JobQueue<string>({ concurrency: 2, maxAttempts: 3, retryDelayMs: 80 });

// Each listener only does one small thing. Adding a "slack alert" later means one more `on()`.
queue.on('started', (job: Job<string>) => console.log(`${n()}  start   #${job.id} ${job.name} (attempt ${job.attempts})`));
queue.on('done', (result: JobResult<string>) => console.log(`${n()}  done    #${result.job.id} -> ${result.value}`));
queue.on('retry', (job: Job<string>, err: Error) => console.log(`${n()}  retry   #${job.id} after "${err.message}"`));
queue.on('failed', (job: Job<string>, err: Error) => console.log(`${n()}  FAILED  #${job.id} ${job.name}: ${err.message}`));

// A printer that is flaky: the first attempt jams, the second works.
let jamCount = 0;
const flakyPrinter = async (): Promise<string> => {
  await wait(100);
  if (jamCount++ < 1) throw new Error('paper jam');
  return 'label printed (after fixing the jam)';
};

queue.add('label PK1001', async () => { await wait(290); return 'label PK1001 printed'; });
queue.add('label PK1002', async () => { await wait(100); return 'label PK1002 printed'; });
queue.add('label PK1003', flakyPrinter);
queue.add('label PK1004', async () => { await wait(150); throw new Error('printer offline'); });

// 'drain' fires when nothing is running and nothing is waiting: a good place to shut down.
queue.on('drain', () => console.log(`${n()}  queue drained, closing the depot`));

// Output (the order is the same on every run):
// 01  start   #1 label PK1001 (attempt 1)
// 02  start   #2 label PK1002 (attempt 1)
// 03  done    #2 -> label PK1002 printed
// 04  start   #3 label PK1003 (attempt 1)
// 05  retry   #3 after "paper jam"
// 06  start   #4 label PK1004 (attempt 1)
// 07  done    #1 -> label PK1001 printed
// 08  start   #3 label PK1003 (attempt 2)
// 09  retry   #4 after "printer offline"
// 10  done    #3 -> label printed (after fixing the jam)
// 11  start   #4 label PK1004 (attempt 2)
// 12  retry   #4 after "printer offline"
// 13  start   #4 label PK1004 (attempt 3)
// 14  FAILED  #4 label PK1004: printer offline
// 15  queue drained, closing the depot
export {};
