/*
 * Learnbyte playground - ambient declarations for the Node.js surface the sandbox runtime supports.
 * Self-contained (no external imports) and checked with TypeScript 5.0 `strict`,
 * lib = es2022 + dom. Only what the runtime really implements is declared.
 */

/* ------------------------------------------------------------------------------------------ globals */

interface ErrorConstructor {
  captureStackTrace(targetObject: object, constructorOpt?: Function): void;
  stackTraceLimit: number;
}

type BufferEncoding =
  | 'ascii' | 'utf8' | 'utf-8' | 'utf16le' | 'ucs2' | 'ucs-2'
  | 'base64' | 'base64url' | 'latin1' | 'binary' | 'hex';

interface Buffer extends Uint8Array {
  toString(encoding?: BufferEncoding, start?: number, end?: number): string;
  toJSON(): { type: 'Buffer'; data: number[] };
  equals(otherBuffer: Uint8Array): boolean;
  compare(target: Uint8Array): -1 | 0 | 1;
  slice(start?: number, end?: number): Buffer;
  subarray(start?: number, end?: number): Buffer;
  write(string: string, encoding?: BufferEncoding): number;
  write(string: string, offset: number, encoding?: BufferEncoding): number;
  write(string: string, offset: number, length: number, encoding?: BufferEncoding): number;
  fill(value: string | Uint8Array | number, offset?: number, end?: number, encoding?: BufferEncoding): this;
  copy(target: Uint8Array, targetStart?: number, sourceStart?: number, sourceEnd?: number): number;
  indexOf(value: string | number | Uint8Array, byteOffset?: number, encoding?: BufferEncoding): number;
  includes(value: string | number | Uint8Array, byteOffset?: number, encoding?: BufferEncoding): boolean;
  readUInt8(offset?: number): number;
  readUInt16LE(offset?: number): number;
  readUInt16BE(offset?: number): number;
  readUInt32LE(offset?: number): number;
  readUInt32BE(offset?: number): number;
  readUint8(offset?: number): number;
  readUint16LE(offset?: number): number;
  readUint16BE(offset?: number): number;
  readUint32LE(offset?: number): number;
  readUint32BE(offset?: number): number;
  readInt8(offset?: number): number;
  readInt16LE(offset?: number): number;
  readInt16BE(offset?: number): number;
  readInt32LE(offset?: number): number;
  readInt32BE(offset?: number): number;
  readFloatLE(offset?: number): number;
  readFloatBE(offset?: number): number;
  readDoubleLE(offset?: number): number;
  readDoubleBE(offset?: number): number;
  readBigUInt64LE(offset?: number): bigint;
  readBigUInt64BE(offset?: number): bigint;
  writeUInt8(value: number, offset?: number): number;
  writeUInt16LE(value: number, offset?: number): number;
  writeUInt16BE(value: number, offset?: number): number;
  writeUInt32LE(value: number, offset?: number): number;
  writeUInt32BE(value: number, offset?: number): number;
  writeUint8(value: number, offset?: number): number;
  writeUint16LE(value: number, offset?: number): number;
  writeUint16BE(value: number, offset?: number): number;
  writeUint32LE(value: number, offset?: number): number;
  writeUint32BE(value: number, offset?: number): number;
  writeInt8(value: number, offset?: number): number;
  writeInt16LE(value: number, offset?: number): number;
  writeInt16BE(value: number, offset?: number): number;
  writeInt32LE(value: number, offset?: number): number;
  writeInt32BE(value: number, offset?: number): number;
  writeFloatLE(value: number, offset?: number): number;
  writeFloatBE(value: number, offset?: number): number;
  writeDoubleLE(value: number, offset?: number): number;
  writeDoubleBE(value: number, offset?: number): number;
  reverse(): this;
}

interface BufferConstructor {
  new (size: number): Buffer;
  prototype: Buffer;
  from(data: string, encoding?: BufferEncoding): Buffer;
  from(data: ArrayBuffer, byteOffset?: number, length?: number): Buffer;
  from(data: ArrayLike<number> | Uint8Array): Buffer;
  from(data: { type: 'Buffer'; data: number[] }): Buffer;
  alloc(size: number, fill?: string | number | Uint8Array, encoding?: BufferEncoding): Buffer;
  allocUnsafe(size: number): Buffer;
  isBuffer(obj: unknown): obj is Buffer;
  isEncoding(encoding: string): encoding is BufferEncoding;
  byteLength(string: string | ArrayBuffer | ArrayBufferView, encoding?: BufferEncoding): number;
  concat(list: ReadonlyArray<Uint8Array>, totalLength?: number): Buffer;
  compare(buf1: Uint8Array, buf2: Uint8Array): -1 | 0 | 1;
  poolSize: number;
}

declare var Buffer: BufferConstructor;

declare namespace NodeJS {
  type Signals = 'SIGINT' | 'SIGTERM' | 'SIGHUP' | 'SIGKILL' | 'SIGUSR1' | 'SIGUSR2';
  type Platform = 'aix' | 'android' | 'darwin' | 'freebsd' | 'linux' | 'openbsd' | 'sunos' | 'win32';
  type BeforeExitListener = (code: number) => void;
  type ExitListener = (code: number) => void;
  type UncaughtExceptionListener = (error: Error, origin: string) => void;
  type UnhandledRejectionListener = (reason: unknown, promise: Promise<unknown>) => void;
  type WarningListener = (warning: Error) => void;
  type SignalsListener = (signal: Signals) => void;

  interface ErrnoException extends Error {
    errno?: number;
    code?: string;
    path?: string;
    syscall?: string;
  }

  interface EventEmitter {
    addListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    on(eventName: string | symbol, listener: (...args: any[]) => void): this;
    once(eventName: string | symbol, listener: (...args: any[]) => void): this;
    removeListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    off(eventName: string | symbol, listener: (...args: any[]) => void): this;
    removeAllListeners(event?: string | symbol): this;
    setMaxListeners(n: number): this;
    getMaxListeners(): number;
    listeners(eventName: string | symbol): Function[];
    rawListeners(eventName: string | symbol): Function[];
    emit(eventName: string | symbol, ...args: any[]): boolean;
    listenerCount(eventName: string | symbol): number;
    prependListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    prependOnceListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    eventNames(): Array<string | symbol>;
  }

  interface ReadableStream extends EventEmitter {
    readable: boolean;
    read(size?: number): string | Buffer | null;
    setEncoding(encoding: BufferEncoding): this;
    pause(): this;
    resume(): this;
    isPaused(): boolean;
    pipe<T extends WritableStream>(destination: T, options?: { end?: boolean }): T;
    unpipe(destination?: WritableStream): this;
    [Symbol.asyncIterator](): AsyncIterableIterator<string | Buffer>;
  }

  interface WritableStream extends EventEmitter {
    writable: boolean;
    write(buffer: Uint8Array | string, cb?: (err?: Error | null) => void): boolean;
    write(str: string, encoding?: BufferEncoding, cb?: (err?: Error | null) => void): boolean;
    end(cb?: () => void): this;
    end(data: string | Uint8Array, cb?: () => void): this;
    end(str: string, encoding?: BufferEncoding, cb?: () => void): this;
  }

  interface ReadWriteStream extends ReadableStream, WritableStream {}

  interface ReadStream extends ReadableStream {
    isTTY: boolean;
    fd: number;
    setRawMode(mode: boolean): this;
  }

  interface WriteStream extends WritableStream {
    isTTY: boolean;
    fd: number;
    columns: number;
    rows: number;
    hasColors(count?: number): boolean;
    getColorDepth(env?: object): number;
  }

  interface ProcessEnv {
    [key: string]: string | undefined;
    TZ?: string;
    NODE_ENV?: string;
  }

  interface ProcessVersions {
    [key: string]: string;
    node: string;
    v8: string;
  }

  interface MemoryUsageFn {
    (): { rss: number; heapTotal: number; heapUsed: number; external: number; arrayBuffers: number };
    rss(): number;
  }

  interface HRTime {
    (time?: [number, number]): [number, number];
    bigint(): bigint;
  }

  interface Process extends EventEmitter {
    stdin: ReadStream;
    stdout: WriteStream;
    stderr: WriteStream;
    argv: string[];
    execArgv: string[];
    execPath: string;
    env: ProcessEnv;
    exitCode?: number;
    exiting?: boolean;
    pid: number;
    ppid: number;
    arch: string;
    platform: Platform;
    title: string;
    version: string;
    versions: ProcessVersions;
    release: { name: string; lts?: string };
    config: object;
    features: object;
    cwd(): string;
    chdir(directory: string): void;
    umask(mask?: number): number;
    uptime(): number;
    hrtime: HRTime;
    memoryUsage: MemoryUsageFn;
    cpuUsage(previousValue?: { user: number; system: number }): { user: number; system: number };
    nextTick(callback: Function, ...args: any[]): void;
    emitWarning(warning: string | Error, type?: string): void;
    exit(code?: number): never;
    kill(pid: number, signal?: string | number): true;
    abort(): never;
    on(event: 'exit', listener: ExitListener): this;
    on(event: 'beforeExit', listener: BeforeExitListener): this;
    on(event: 'uncaughtException', listener: UncaughtExceptionListener): this;
    on(event: 'unhandledRejection', listener: UnhandledRejectionListener): this;
    on(event: 'warning', listener: WarningListener): this;
    on(event: Signals, listener: SignalsListener): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'exit', listener: ExitListener): this;
    once(event: 'beforeExit', listener: BeforeExitListener): this;
    once(event: 'uncaughtException', listener: UncaughtExceptionListener): this;
    once(event: 'unhandledRejection', listener: UnhandledRejectionListener): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  interface Timer {
    hasRef(): boolean;
    ref(): this;
    refresh(): this;
    unref(): this;
    [Symbol.toPrimitive](): number;
  }
  interface Timeout extends Timer {
    close(): this;
  }
  interface Immediate {
    hasRef(): boolean;
    ref(): this;
    unref(): this;
  }

  interface Module {
    exports: any;
    id: string;
    filename: string;
    loaded: boolean;
    children: Module[];
    paths: string[];
    require: Require;
  }

  interface Require {
    (id: 'fs' | 'node:fs'): typeof import('fs');
    (id: 'fs/promises' | 'node:fs/promises'): typeof import('fs/promises');
    (id: 'path' | 'node:path'): typeof import('path');
    (id: 'events' | 'node:events'): typeof import('events');
    (id: 'util' | 'node:util'): typeof import('util');
    (id: 'os' | 'node:os'): typeof import('os');
    (id: 'assert' | 'node:assert'): typeof import('assert');
    (id: 'http' | 'node:http'): typeof import('http');
    (id: 'https' | 'node:https'): typeof import('https');
    (id: 'crypto' | 'node:crypto'): typeof import('crypto');
    (id: 'readline' | 'node:readline'): typeof import('readline');
    (id: 'stream' | 'node:stream'): typeof import('stream');
    (id: 'url' | 'node:url'): typeof import('url');
    (id: 'querystring' | 'node:querystring'): typeof import('querystring');
    (id: 'buffer' | 'node:buffer'): typeof import('buffer');
    (id: 'string_decoder' | 'node:string_decoder'): typeof import('string_decoder');
    (id: 'timers' | 'node:timers'): typeof import('timers');
    (id: 'timers/promises' | 'node:timers/promises'): typeof import('timers/promises');
    (id: 'perf_hooks' | 'node:perf_hooks'): typeof import('perf_hooks');
    (id: 'node:test'): typeof import('node:test');
    (id: string): any;
    resolve(id: string): string;
    cache: { [id: string]: Module | undefined };
    main: Module | undefined;
  }
}

declare var process: NodeJS.Process;
declare var require: NodeJS.Require;
declare var module: NodeJS.Module;
declare var exports: any;
declare var __dirname: string;
declare var __filename: string;
declare var global: typeof globalThis;

declare function setImmediate(callback: (...args: any[]) => void, ...args: any[]): NodeJS.Immediate;
declare function clearImmediate(immediate: NodeJS.Immediate | undefined): void;

/* ------------------------------------------------------------------------------------------ events */

declare module 'events' {
  class EventEmitter implements NodeJS.EventEmitter {
    constructor(options?: { captureRejections?: boolean });
    addListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    on(eventName: string | symbol, listener: (...args: any[]) => void): this;
    once(eventName: string | symbol, listener: (...args: any[]) => void): this;
    removeListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    off(eventName: string | symbol, listener: (...args: any[]) => void): this;
    removeAllListeners(event?: string | symbol): this;
    setMaxListeners(n: number): this;
    getMaxListeners(): number;
    listeners(eventName: string | symbol): Function[];
    rawListeners(eventName: string | symbol): Function[];
    emit(eventName: string | symbol, ...args: any[]): boolean;
    listenerCount(eventName: string | symbol): number;
    prependListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    prependOnceListener(eventName: string | symbol, listener: (...args: any[]) => void): this;
    eventNames(): Array<string | symbol>;
  }
  import internal = require('node:events');
  namespace EventEmitter {
    export { internal as EventEmitter };
    export const defaultMaxListeners: number;
    export const errorMonitor: unique symbol;
    export function once(emitter: NodeJS.EventEmitter, eventName: string | symbol): Promise<any[]>;
    export function listenerCount(emitter: NodeJS.EventEmitter, eventName: string | symbol): number;
  }
  export = EventEmitter;
}
declare module 'node:events' {
  import events = require('events');
  export = events;
}

/* ------------------------------------------------------------------------------------------ stream */

declare module 'stream' {
  import { EventEmitter } from 'events';

  type TransformCallback = (error?: Error | null, data?: any) => void;

  interface ReadableOptions {
    highWaterMark?: number;
    encoding?: BufferEncoding;
    objectMode?: boolean;
    autoDestroy?: boolean;
    read?(this: Readable, size: number): void;
    destroy?(this: Readable, error: Error | null, callback: (error?: Error | null) => void): void;
  }
  interface WritableOptions {
    highWaterMark?: number;
    decodeStrings?: boolean;
    defaultEncoding?: BufferEncoding;
    objectMode?: boolean;
    write?(this: Writable, chunk: any, encoding: BufferEncoding, callback: (error?: Error | null) => void): void;
    final?(this: Writable, callback: (error?: Error | null) => void): void;
    destroy?(this: Writable, error: Error | null, callback: (error?: Error | null) => void): void;
  }
  interface DuplexOptions extends Omit<ReadableOptions, 'read' | 'destroy'>, Omit<WritableOptions, 'write' | 'final' | 'destroy'> {
    read?(this: Duplex, size: number): void;
    write?(this: Duplex, chunk: any, encoding: BufferEncoding, callback: (error?: Error | null) => void): void;
    final?(this: Duplex, callback: (error?: Error | null) => void): void;
    destroy?(this: Duplex, error: Error | null, callback: (error?: Error | null) => void): void;
    allowHalfOpen?: boolean;
    readableObjectMode?: boolean;
    writableObjectMode?: boolean;
    readableHighWaterMark?: number;
    writableHighWaterMark?: number;
  }
  interface TransformOptions extends DuplexOptions {
    transform?(this: Transform, chunk: any, encoding: BufferEncoding, callback: TransformCallback): void;
    flush?(this: Transform, callback: TransformCallback): void;
  }

  class Stream extends EventEmitter {
    constructor(options?: ReadableOptions);
    pipe<T extends NodeJS.WritableStream>(destination: T, options?: { end?: boolean }): T;
  }

  class Readable extends Stream implements NodeJS.ReadableStream {
    constructor(options?: ReadableOptions);
    static from(iterable: Iterable<any> | AsyncIterable<any>, options?: ReadableOptions): Readable;
    readable: boolean;
    readonly readableEnded: boolean;
    readonly readableFlowing: boolean | null;
    readonly readableHighWaterMark: number;
    readonly readableLength: number;
    readonly readableObjectMode: boolean;
    readonly readableEncoding: BufferEncoding | null;
    destroyed: boolean;
    _read(size: number): void;
    read(size?: number): any;
    setEncoding(encoding: BufferEncoding): this;
    pause(): this;
    resume(): this;
    isPaused(): boolean;
    unpipe(destination?: NodeJS.WritableStream): this;
    unshift(chunk: any, encoding?: BufferEncoding): void;
    push(chunk: any, encoding?: BufferEncoding): boolean;
    _destroy(error: Error | null, callback: (error?: Error | null) => void): void;
    destroy(error?: Error): this;
    map(fn: (data: any) => any): Readable;
    filter(fn: (data: any) => boolean | Promise<boolean>): Readable;
    toArray(): Promise<any[]>;
    [Symbol.asyncIterator](): AsyncIterableIterator<any>;
    on(event: 'close', listener: () => void): this;
    on(event: 'data', listener: (chunk: any) => void): this;
    on(event: 'end', listener: () => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: 'pause', listener: () => void): this;
    on(event: 'readable', listener: () => void): this;
    on(event: 'resume', listener: () => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'close', listener: () => void): this;
    once(event: 'data', listener: (chunk: any) => void): this;
    once(event: 'end', listener: () => void): this;
    once(event: 'error', listener: (err: Error) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  class Writable extends Stream implements NodeJS.WritableStream {
    constructor(options?: WritableOptions);
    writable: boolean;
    readonly writableEnded: boolean;
    readonly writableFinished: boolean;
    readonly writableHighWaterMark: number;
    readonly writableLength: number;
    readonly writableObjectMode: boolean;
    readonly writableNeedDrain: boolean;
    destroyed: boolean;
    _write(chunk: any, encoding: BufferEncoding, callback: (error?: Error | null) => void): void;
    _final(callback: (error?: Error | null) => void): void;
    _destroy(error: Error | null, callback: (error?: Error | null) => void): void;
    write(chunk: any, callback?: (error: Error | null | undefined) => void): boolean;
    write(chunk: any, encoding: BufferEncoding, callback?: (error: Error | null | undefined) => void): boolean;
    end(cb?: () => void): this;
    end(chunk: any, cb?: () => void): this;
    end(chunk: any, encoding: BufferEncoding, cb?: () => void): this;
    setDefaultEncoding(encoding: BufferEncoding): this;
    cork(): void;
    uncork(): void;
    destroy(error?: Error): this;
    on(event: 'close', listener: () => void): this;
    on(event: 'drain', listener: () => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: 'finish', listener: () => void): this;
    on(event: 'pipe', listener: (src: Readable) => void): this;
    on(event: 'unpipe', listener: (src: Readable) => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'close', listener: () => void): this;
    once(event: 'drain', listener: () => void): this;
    once(event: 'error', listener: (err: Error) => void): this;
    once(event: 'finish', listener: () => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  class Duplex extends Readable implements NodeJS.ReadWriteStream {
    constructor(options?: DuplexOptions);
    allowHalfOpen: boolean;
    writable: boolean;
    readonly writableEnded: boolean;
    readonly writableFinished: boolean;
    readonly writableHighWaterMark: number;
    readonly writableLength: number;
    readonly writableObjectMode: boolean;
    _write(chunk: any, encoding: BufferEncoding, callback: (error?: Error | null) => void): void;
    _final(callback: (error?: Error | null) => void): void;
    write(chunk: any, callback?: (error: Error | null | undefined) => void): boolean;
    write(chunk: any, encoding: BufferEncoding, callback?: (error: Error | null | undefined) => void): boolean;
    end(cb?: () => void): this;
    end(chunk: any, cb?: () => void): this;
    end(chunk: any, encoding: BufferEncoding, cb?: () => void): this;
    setDefaultEncoding(encoding: BufferEncoding): this;
    cork(): void;
    uncork(): void;
  }

  class Transform extends Duplex {
    constructor(options?: TransformOptions);
    _transform(chunk: any, encoding: BufferEncoding, callback: TransformCallback): void;
    _flush(callback: TransformCallback): void;
  }

  class PassThrough extends Transform {}

  type PipelineStep =
    | NodeJS.ReadableStream
    | NodeJS.WritableStream
    | NodeJS.ReadWriteStream
    | Iterable<any>
    | AsyncIterable<any>
    | ((source: AsyncIterable<any>) => AsyncIterable<any> | Promise<any>);
  type PipelineCallback = (err: NodeJS.ErrnoException | null) => void;

  function pipeline(s1: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(s1: PipelineStep, s2: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(s1: PipelineStep, s2: PipelineStep, s3: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(s1: PipelineStep, s2: PipelineStep, s3: PipelineStep, s4: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(s1: PipelineStep, s2: PipelineStep, s3: PipelineStep, s4: PipelineStep, s5: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(s1: PipelineStep, s2: PipelineStep, s3: PipelineStep, s4: PipelineStep, s5: PipelineStep, s6: PipelineStep, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(steps: ReadonlyArray<PipelineStep>, callback: PipelineCallback): NodeJS.WritableStream;
  function pipeline(...args: Array<PipelineStep | PipelineCallback>): NodeJS.WritableStream;
  function finished(stream: NodeJS.ReadableStream | NodeJS.WritableStream, callback: (err?: NodeJS.ErrnoException | null) => void): () => void;

  namespace promises {
    function pipeline(...steps: PipelineStep[]): Promise<void>;
    function pipeline(steps: ReadonlyArray<PipelineStep>): Promise<void>;
    function finished(stream: NodeJS.ReadableStream | NodeJS.WritableStream): Promise<void>;
  }

  export {
    Stream, Readable, Writable, Duplex, Transform, PassThrough, pipeline, finished, promises,
    TransformCallback, ReadableOptions, WritableOptions, DuplexOptions, TransformOptions, PipelineStep, PipelineCallback
  };
  export default Stream;
}
declare module 'node:stream' {
  export * from 'stream';
  export { default } from 'stream';
}
declare module 'stream/promises' {
  import { PipelineStep } from 'stream';
  function pipeline(...steps: PipelineStep[]): Promise<void>;
  function pipeline(steps: ReadonlyArray<PipelineStep>): Promise<void>;
  function finished(stream: NodeJS.ReadableStream | NodeJS.WritableStream): Promise<void>;
  export { pipeline, finished };
}
declare module 'node:stream/promises' {
  export * from 'stream/promises';
}

/* ------------------------------------------------------------------------------------------ fs */

declare module 'fs' {
  import { URL } from 'url';
  import { Readable, Writable } from 'stream';
  import { EventEmitter } from 'events';
  import * as promises from 'fs/promises';

  type PathLike = string | Buffer | URL;
  type PathOrFileDescriptor = PathLike | number;
  type NoParamCallback = (err: NodeJS.ErrnoException | null) => void;
  type Mode = number | string;
  type ReadEncoding = BufferEncoding;

  interface ReadFileOptions { encoding?: BufferEncoding | null; flag?: string }
  interface ReadFileOptionsWithEncoding { encoding: BufferEncoding; flag?: string }
  interface WriteFileOptions { encoding?: BufferEncoding | null; mode?: Mode; flag?: string }
  interface MakeDirectoryOptions { recursive?: boolean; mode?: Mode }
  interface RmOptions { force?: boolean; recursive?: boolean; maxRetries?: number; retryDelay?: number }
  interface RmDirOptions { recursive?: boolean }
  interface CopyOptions { recursive?: boolean; force?: boolean; errorOnExist?: boolean }
  interface StatOptions { throwIfNoEntry?: boolean }
  interface ReaddirOptions { encoding?: BufferEncoding | null; withFileTypes?: false; recursive?: boolean }
  interface ReaddirWithTypesOptions { encoding?: BufferEncoding | null; withFileTypes: true; recursive?: boolean }

  class Stats {
    dev: number;
    ino: number;
    mode: number;
    nlink: number;
    uid: number;
    gid: number;
    rdev: number;
    size: number;
    blksize: number;
    blocks: number;
    atimeMs: number;
    mtimeMs: number;
    ctimeMs: number;
    birthtimeMs: number;
    atime: Date;
    mtime: Date;
    ctime: Date;
    birthtime: Date;
    isFile(): boolean;
    isDirectory(): boolean;
    isSymbolicLink(): boolean;
    isFIFO(): boolean;
    isSocket(): boolean;
    isBlockDevice(): boolean;
    isCharacterDevice(): boolean;
  }

  class Dirent {
    name: string;
    path: string;
    isFile(): boolean;
    isDirectory(): boolean;
    isSymbolicLink(): boolean;
  }

  interface ReadStream extends Readable {
    path: string;
    bytesRead: number;
    close(callback?: (err?: NodeJS.ErrnoException | null) => void): void;
    on(event: 'open', listener: (fd: number) => void): this;
    on(event: 'ready', listener: () => void): this;
    on(event: 'close', listener: () => void): this;
    on(event: 'data', listener: (chunk: any) => void): this;
    on(event: 'end', listener: () => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
  }
  interface WriteStream extends Writable {
    path: string;
    bytesWritten: number;
    close(callback?: (err?: NodeJS.ErrnoException | null) => void): void;
    on(event: 'open', listener: (fd: number) => void): this;
    on(event: 'ready', listener: () => void): this;
    on(event: 'close', listener: () => void): this;
    on(event: 'finish', listener: () => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
  }
  interface FSWatcher extends EventEmitter {
    close(): void;
    unref(): this;
  }

  const constants: { F_OK: number; R_OK: number; W_OK: number; X_OK: number; COPYFILE_EXCL: number };

  /* sync */
  function existsSync(path: PathLike): boolean;
  function readFileSync(path: PathOrFileDescriptor, options: ReadFileOptionsWithEncoding | BufferEncoding): string;
  function readFileSync(path: PathOrFileDescriptor, options?: ReadFileOptions | null): Buffer;
  function writeFileSync(file: PathOrFileDescriptor, data: string | Uint8Array, options?: WriteFileOptions | BufferEncoding): void;
  function appendFileSync(path: PathOrFileDescriptor, data: string | Uint8Array, options?: WriteFileOptions | BufferEncoding): void;
  function mkdirSync(path: PathLike, options: MakeDirectoryOptions & { recursive: true }): string | undefined;
  function mkdirSync(path: PathLike, options?: Mode | (MakeDirectoryOptions & { recursive?: false }) | null): void;
  function mkdirSync(path: PathLike, options?: Mode | MakeDirectoryOptions | null): string | undefined;
  function readdirSync(path: PathLike, options: ReaddirWithTypesOptions): Dirent[];
  function readdirSync(path: PathLike, options?: ReaddirOptions | BufferEncoding | null): string[];
  function statSync(path: PathLike, options: StatOptions & { throwIfNoEntry: false }): Stats | undefined;
  function statSync(path: PathLike, options?: StatOptions): Stats;
  function lstatSync(path: PathLike, options: StatOptions & { throwIfNoEntry: false }): Stats | undefined;
  function lstatSync(path: PathLike, options?: StatOptions): Stats;
  function fstatSync(fd: number): Stats;
  function unlinkSync(path: PathLike): void;
  function rmdirSync(path: PathLike, options?: RmDirOptions): void;
  function rmSync(path: PathLike, options?: RmOptions): void;
  function renameSync(oldPath: PathLike, newPath: PathLike): void;
  function copyFileSync(src: PathLike, dest: PathLike, mode?: number): void;
  function cpSync(source: PathLike, destination: PathLike, opts?: CopyOptions): void;
  function accessSync(path: PathLike, mode?: number): void;
  function truncateSync(path: PathLike, len?: number): void;
  function realpathSync(path: PathLike): string;
  function mkdtempSync(prefix: string): string;
  function utimesSync(path: PathLike, atime: number | Date, mtime: number | Date): void;
  function chmodSync(path: PathLike, mode: Mode): void;
  function openSync(path: PathLike, flags?: string | number, mode?: Mode): number;
  function closeSync(fd: number): void;
  function readSync(fd: number, buffer: Uint8Array, offset?: number, length?: number, position?: number | null): number;
  function writeSync(fd: number, data: string | Uint8Array, offset?: number, length?: number): number;

  /* callbacks */
  function exists(path: PathLike, callback: (exists: boolean) => void): void;
  function readFile(path: PathOrFileDescriptor, options: ReadFileOptionsWithEncoding | BufferEncoding, callback: (err: NodeJS.ErrnoException | null, data: string) => void): void;
  function readFile(path: PathOrFileDescriptor, options: ReadFileOptions | null | undefined, callback: (err: NodeJS.ErrnoException | null, data: Buffer) => void): void;
  function readFile(path: PathOrFileDescriptor, callback: (err: NodeJS.ErrnoException | null, data: Buffer) => void): void;
  function writeFile(file: PathOrFileDescriptor, data: string | Uint8Array, options: WriteFileOptions | BufferEncoding, callback: NoParamCallback): void;
  function writeFile(file: PathOrFileDescriptor, data: string | Uint8Array, callback: NoParamCallback): void;
  function appendFile(path: PathOrFileDescriptor, data: string | Uint8Array, options: WriteFileOptions | BufferEncoding, callback: NoParamCallback): void;
  function appendFile(path: PathOrFileDescriptor, data: string | Uint8Array, callback: NoParamCallback): void;
  function mkdir(path: PathLike, options: MakeDirectoryOptions & { recursive: true }, callback: (err: NodeJS.ErrnoException | null, path?: string) => void): void;
  function mkdir(path: PathLike, options: Mode | MakeDirectoryOptions | null | undefined, callback: NoParamCallback): void;
  function mkdir(path: PathLike, callback: NoParamCallback): void;
  function readdir(path: PathLike, options: ReaddirWithTypesOptions, callback: (err: NodeJS.ErrnoException | null, files: Dirent[]) => void): void;
  function readdir(path: PathLike, options: ReaddirOptions | BufferEncoding | null | undefined, callback: (err: NodeJS.ErrnoException | null, files: string[]) => void): void;
  function readdir(path: PathLike, callback: (err: NodeJS.ErrnoException | null, files: string[]) => void): void;
  function stat(path: PathLike, callback: (err: NodeJS.ErrnoException | null, stats: Stats) => void): void;
  function lstat(path: PathLike, callback: (err: NodeJS.ErrnoException | null, stats: Stats) => void): void;
  function unlink(path: PathLike, callback: NoParamCallback): void;
  function rmdir(path: PathLike, callback: NoParamCallback): void;
  function rmdir(path: PathLike, options: RmDirOptions, callback: NoParamCallback): void;
  function rm(path: PathLike, callback: NoParamCallback): void;
  function rm(path: PathLike, options: RmOptions, callback: NoParamCallback): void;
  function rename(oldPath: PathLike, newPath: PathLike, callback: NoParamCallback): void;
  function copyFile(src: PathLike, dest: PathLike, callback: NoParamCallback): void;
  function copyFile(src: PathLike, dest: PathLike, mode: number, callback: NoParamCallback): void;
  function cp(source: PathLike, destination: PathLike, callback: NoParamCallback): void;
  function cp(source: PathLike, destination: PathLike, opts: CopyOptions, callback: NoParamCallback): void;
  function access(path: PathLike, callback: NoParamCallback): void;
  function access(path: PathLike, mode: number | undefined, callback: NoParamCallback): void;
  function truncate(path: PathLike, callback: NoParamCallback): void;
  function truncate(path: PathLike, len: number | undefined, callback: NoParamCallback): void;
  function realpath(path: PathLike, callback: (err: NodeJS.ErrnoException | null, resolvedPath: string) => void): void;
  function mkdtemp(prefix: string, callback: (err: NodeJS.ErrnoException | null, folder: string) => void): void;
  function utimes(path: PathLike, atime: number | Date, mtime: number | Date, callback: NoParamCallback): void;
  function chmod(path: PathLike, mode: Mode, callback: NoParamCallback): void;
  function open(path: PathLike, flags: string | number, callback: (err: NodeJS.ErrnoException | null, fd: number) => void): void;
  function close(fd: number, callback?: NoParamCallback): void;
  function read(fd: number, buffer: Uint8Array, offset: number, length: number, position: number | null, callback: (err: NodeJS.ErrnoException | null, bytesRead: number, buffer: Uint8Array) => void): void;
  function write(fd: number, data: string | Uint8Array, callback: (err: NodeJS.ErrnoException | null, written: number, data: string | Uint8Array) => void): void;

  /* streams and watchers */
  function createReadStream(path: PathLike, options?: BufferEncoding | { encoding?: BufferEncoding; start?: number; end?: number; highWaterMark?: number }): ReadStream;
  function createWriteStream(path: PathLike, options?: BufferEncoding | { encoding?: BufferEncoding; flags?: string }): WriteStream;
  function watch(filename: PathLike, listener?: (event: string, filename: string | null) => void): FSWatcher;
  function watchFile(filename: PathLike, listener: (curr: Stats, prev: Stats) => void): void;
  function unwatchFile(filename: PathLike): void;

  export {
    promises, constants, Stats, Dirent, ReadStream, WriteStream, FSWatcher,
    PathLike, PathOrFileDescriptor, NoParamCallback, Mode,
    existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, statSync, lstatSync, fstatSync,
    unlinkSync, rmdirSync, rmSync, renameSync, copyFileSync, cpSync, accessSync, truncateSync, realpathSync,
    mkdtempSync, utimesSync, chmodSync, openSync, closeSync, readSync, writeSync,
    exists, readFile, writeFile, appendFile, mkdir, readdir, stat, lstat, unlink, rmdir, rm, rename, copyFile,
    cp, access, truncate, realpath, mkdtemp, utimes, chmod, open, close, read, write,
    createReadStream, createWriteStream, watch, watchFile, unwatchFile
  };
}
declare module 'node:fs' {
  export * from 'fs';
}

declare module 'fs/promises' {
  import { PathLike, Stats, Dirent, Mode } from 'fs';

  interface FileHandle {
    readonly fd: number;
    readFile(options?: { encoding?: BufferEncoding | null } | BufferEncoding | null): Promise<string | Buffer>;
    writeFile(data: string | Uint8Array, options?: { encoding?: BufferEncoding | null } | BufferEncoding | null): Promise<void>;
    appendFile(data: string | Uint8Array, options?: { encoding?: BufferEncoding | null } | BufferEncoding | null): Promise<void>;
    stat(): Promise<Stats>;
    close(): Promise<void>;
  }

  const constants: { F_OK: number; R_OK: number; W_OK: number; X_OK: number; COPYFILE_EXCL: number };

  function readFile(path: PathLike | FileHandle, options: { encoding: BufferEncoding; flag?: string } | BufferEncoding): Promise<string>;
  function readFile(path: PathLike | FileHandle, options?: { encoding?: null; flag?: string } | null): Promise<Buffer>;
  function writeFile(file: PathLike | FileHandle, data: string | Uint8Array, options?: { encoding?: BufferEncoding | null; mode?: Mode; flag?: string } | BufferEncoding | null): Promise<void>;
  function appendFile(path: PathLike | FileHandle, data: string | Uint8Array, options?: { encoding?: BufferEncoding | null; mode?: Mode; flag?: string } | BufferEncoding | null): Promise<void>;
  function mkdir(path: PathLike, options: { recursive: true; mode?: Mode }): Promise<string | undefined>;
  function mkdir(path: PathLike, options?: Mode | { recursive?: false; mode?: Mode } | null): Promise<void>;
  function mkdir(path: PathLike, options?: Mode | { recursive?: boolean; mode?: Mode } | null): Promise<string | undefined>;
  function readdir(path: PathLike, options: { withFileTypes: true; encoding?: BufferEncoding | null; recursive?: boolean }): Promise<Dirent[]>;
  function readdir(path: PathLike, options?: { withFileTypes?: false; encoding?: BufferEncoding | null; recursive?: boolean } | BufferEncoding | null): Promise<string[]>;
  function stat(path: PathLike, options?: { throwIfNoEntry?: boolean }): Promise<Stats>;
  function lstat(path: PathLike, options?: { throwIfNoEntry?: boolean }): Promise<Stats>;
  function unlink(path: PathLike): Promise<void>;
  function rmdir(path: PathLike, options?: { recursive?: boolean }): Promise<void>;
  function rm(path: PathLike, options?: { force?: boolean; recursive?: boolean }): Promise<void>;
  function rename(oldPath: PathLike, newPath: PathLike): Promise<void>;
  function copyFile(src: PathLike, dest: PathLike, mode?: number): Promise<void>;
  function cp(source: PathLike, destination: PathLike, opts?: { recursive?: boolean; force?: boolean; errorOnExist?: boolean }): Promise<void>;
  function access(path: PathLike, mode?: number): Promise<void>;
  function truncate(path: PathLike, len?: number): Promise<void>;
  function realpath(path: PathLike): Promise<string>;
  function mkdtemp(prefix: string): Promise<string>;
  function utimes(path: PathLike, atime: number | Date, mtime: number | Date): Promise<void>;
  function chmod(path: PathLike, mode: Mode): Promise<void>;
  function open(path: PathLike, flags?: string | number): Promise<FileHandle>;

  export {
    FileHandle, constants, readFile, writeFile, appendFile, mkdir, readdir, stat, lstat, unlink, rmdir, rm, rename,
    copyFile, cp, access, truncate, realpath, mkdtemp, utimes, chmod, open
  };
}
declare module 'node:fs/promises' {
  export * from 'fs/promises';
}

/* ------------------------------------------------------------------------------------------ path */

declare module 'path' {
  namespace path {
    interface ParsedPath { root: string; dir: string; base: string; ext: string; name: string }
    interface FormatInputPathObject { root?: string; dir?: string; base?: string; ext?: string; name?: string }
    interface PlatformPath {
      normalize(path: string): string;
      join(...paths: string[]): string;
      resolve(...paths: string[]): string;
      isAbsolute(path: string): boolean;
      relative(from: string, to: string): string;
      dirname(path: string): string;
      basename(path: string, suffix?: string): string;
      extname(path: string): string;
      readonly sep: '/' | '\\';
      readonly delimiter: ';' | ':';
      parse(path: string): ParsedPath;
      format(pathObject: FormatInputPathObject): string;
      toNamespacedPath(path: string): string;
      posix: PlatformPath;
      win32: PlatformPath;
    }
  }
  const path: path.PlatformPath;
  export = path;
}
declare module 'node:path' {
  import path = require('path');
  export = path;
}

/* ------------------------------------------------------------------------------------------ util */

declare module 'util' {
  interface InspectOptions {
    showHidden?: boolean;
    depth?: number | null;
    colors?: boolean;
    customInspect?: boolean;
    maxArrayLength?: number | null;
    maxStringLength?: number | null;
    breakLength?: number;
    compact?: boolean | number;
    sorted?: boolean;
    getters?: boolean | 'get' | 'set';
  }
  type CustomInspectFunction = (depth: number, options: InspectOptions, inspect: (value: unknown, options?: InspectOptions) => string) => unknown;

  function inspect(object: unknown, showHidden?: boolean, depth?: number | null, color?: boolean): string;
  function inspect(object: unknown, options?: InspectOptions): string;
  namespace inspect {
    const custom: unique symbol;
    let defaultOptions: InspectOptions;
  }
  function format(format?: unknown, ...param: unknown[]): string;
  function formatWithOptions(inspectOptions: InspectOptions, format?: unknown, ...param: unknown[]): string;
  function isDeepStrictEqual(val1: unknown, val2: unknown): boolean;
  function inherits(constructor: Function, superConstructor: Function): void;
  function deprecate<T extends Function>(fn: T, msg: string, code?: string): T;
  function debuglog(section: string): ((message: string, ...param: unknown[]) => void) & { enabled: boolean };
  function isArray(object: unknown): object is unknown[];

  function callbackify<T1, TResult>(fn: () => Promise<TResult>): (callback: (err: NodeJS.ErrnoException | null, result: TResult) => void) => void;
  function callbackify<T1, TResult>(fn: (arg1: T1) => Promise<TResult>): (arg1: T1, callback: (err: NodeJS.ErrnoException | null, result: TResult) => void) => void;
  function callbackify<T1, T2, TResult>(fn: (arg1: T1, arg2: T2) => Promise<TResult>): (arg1: T1, arg2: T2, callback: (err: NodeJS.ErrnoException | null, result: TResult) => void) => void;

  interface CustomPromisify<TCustom extends Function> extends Function {
    __promisify__: TCustom;
  }
  function promisify<TCustom extends Function>(fn: CustomPromisify<TCustom>): TCustom;
  function promisify<TResult>(fn: (callback: (err: any, result: TResult) => void) => void): () => Promise<TResult>;
  function promisify(fn: (callback: (err?: any) => void) => void): () => Promise<void>;
  function promisify<T1, TResult>(fn: (arg1: T1, callback: (err: any, result: TResult) => void) => void): (arg1: T1) => Promise<TResult>;
  function promisify<T1>(fn: (arg1: T1, callback: (err?: any) => void) => void): (arg1: T1) => Promise<void>;
  function promisify<T1, T2, TResult>(fn: (arg1: T1, arg2: T2, callback: (err: any, result: TResult) => void) => void): (arg1: T1, arg2: T2) => Promise<TResult>;
  function promisify<T1, T2>(fn: (arg1: T1, arg2: T2, callback: (err?: any) => void) => void): (arg1: T1, arg2: T2) => Promise<void>;
  function promisify<T1, T2, T3, TResult>(fn: (arg1: T1, arg2: T2, arg3: T3, callback: (err: any, result: TResult) => void) => void): (arg1: T1, arg2: T2, arg3: T3) => Promise<TResult>;
  function promisify<T1, T2, T3>(fn: (arg1: T1, arg2: T2, arg3: T3, callback: (err?: any) => void) => void): (arg1: T1, arg2: T2, arg3: T3) => Promise<void>;
  function promisify<T1, T2, T3, T4, TResult>(fn: (arg1: T1, arg2: T2, arg3: T3, arg4: T4, callback: (err: any, result: TResult) => void) => void): (arg1: T1, arg2: T2, arg3: T3, arg4: T4) => Promise<TResult>;
  function promisify(fn: Function): Function;
  namespace promisify {
    const custom: unique symbol;
  }

  interface ParseArgsOptionConfig {
    type: 'string' | 'boolean';
    multiple?: boolean;
    short?: string;
    default?: string | boolean | Array<string | boolean>;
  }
  interface ParseArgsConfig {
    args?: string[];
    options?: { [longOption: string]: ParseArgsOptionConfig };
    strict?: boolean;
    allowPositionals?: boolean;
  }
  function parseArgs(config?: ParseArgsConfig): {
    values: { [longOption: string]: string | boolean | Array<string | boolean> | undefined };
    positionals: string[];
  };

  const types: {
    isPromise(value: unknown): value is Promise<unknown>;
    isDate(value: unknown): value is Date;
    isRegExp(value: unknown): value is RegExp;
    isMap(value: unknown): value is Map<unknown, unknown>;
    isSet(value: unknown): value is Set<unknown>;
    isNativeError(value: unknown): value is Error;
    isAsyncFunction(value: unknown): boolean;
    isGeneratorFunction(value: unknown): boolean;
    isTypedArray(value: unknown): boolean;
    isUint8Array(value: unknown): value is Uint8Array;
    isArrayBuffer(value: unknown): value is ArrayBuffer;
    isProxy(value: unknown): boolean;
  };

  const TextEncoder: typeof globalThis.TextEncoder;
  const TextDecoder: typeof globalThis.TextDecoder;

  export {
    InspectOptions, CustomInspectFunction, inspect, format, formatWithOptions, isDeepStrictEqual, inherits, deprecate,
    debuglog, isArray, callbackify, promisify, CustomPromisify, ParseArgsConfig, ParseArgsOptionConfig, parseArgs, types,
    TextEncoder, TextDecoder
  };
}
declare module 'node:util' {
  export * from 'util';
}

/* ------------------------------------------------------------------------------------------ os */

declare module 'os' {
  interface CpuInfo { model: string; speed: number; times: { user: number; nice: number; sys: number; idle: number; irq: number } }
  interface UserInfo { uid: number; gid: number; username: string; homedir: string; shell: string | null }
  interface NetworkInterfaceInfo { address: string; netmask: string; family: string; internal: boolean }
  const EOL: string;
  function platform(): NodeJS.Platform;
  function type(): string;
  function arch(): string;
  function release(): string;
  function hostname(): string;
  function homedir(): string;
  function tmpdir(): string;
  function totalmem(): number;
  function freemem(): number;
  function uptime(): number;
  function loadavg(): number[];
  function endianness(): 'BE' | 'LE';
  function cpus(): CpuInfo[];
  function availableParallelism(): number;
  function userInfo(): UserInfo;
  function networkInterfaces(): { [name: string]: NetworkInterfaceInfo[] | undefined };
  const constants: { signals: { [name: string]: number } };
  export {
    CpuInfo, UserInfo, NetworkInterfaceInfo, EOL, platform, type, arch, release, hostname, homedir, tmpdir, totalmem,
    freemem, uptime, loadavg, endianness, cpus, availableParallelism, userInfo, networkInterfaces, constants
  };
}
declare module 'node:os' {
  export * from 'os';
}

/* ------------------------------------------------------------------------------------------ assert */

declare module 'assert' {
  type AssertPredicate = RegExp | (new () => object) | ((thing: unknown) => boolean) | object | Error;

  function assert(value: unknown, message?: string | Error): asserts value;
  namespace assert {
    class AssertionError extends Error {
      constructor(options?: { message?: string; actual?: unknown; expected?: unknown; operator?: string });
      actual: unknown;
      expected: unknown;
      operator: string;
      generatedMessage: boolean;
      code: 'ERR_ASSERTION';
    }
    function fail(message?: string | Error): never;
    function ok(value: unknown, message?: string | Error): asserts value;
    function equal(actual: unknown, expected: unknown, message?: string | Error): void;
    function notEqual(actual: unknown, expected: unknown, message?: string | Error): void;
    function strictEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
    function notStrictEqual(actual: unknown, expected: unknown, message?: string | Error): void;
    function deepEqual(actual: unknown, expected: unknown, message?: string | Error): void;
    function notDeepEqual(actual: unknown, expected: unknown, message?: string | Error): void;
    function deepStrictEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
    function notDeepStrictEqual(actual: unknown, expected: unknown, message?: string | Error): void;
    function throws(block: () => unknown, message?: string | Error): void;
    function throws(block: () => unknown, error: AssertPredicate, message?: string | Error): void;
    function doesNotThrow(block: () => unknown, message?: string | Error): void;
    function rejects(block: (() => Promise<unknown>) | Promise<unknown>, message?: string | Error): Promise<void>;
    function rejects(block: (() => Promise<unknown>) | Promise<unknown>, error: AssertPredicate, message?: string | Error): Promise<void>;
    function doesNotReject(block: (() => Promise<unknown>) | Promise<unknown>, message?: string | Error): Promise<void>;
    function match(value: string, regExp: RegExp, message?: string | Error): void;
    function doesNotMatch(value: string, regExp: RegExp, message?: string | Error): void;
    function ifError(value: unknown): asserts value is null | undefined;
    const strict: typeof assert;
  }
  export = assert;
}
declare module 'node:assert' {
  import assert = require('assert');
  export = assert;
}
declare module 'assert/strict' {
  import { strict } from 'assert';
  export = strict;
}
declare module 'node:assert/strict' {
  import { strict } from 'assert';
  export = strict;
}

/* ------------------------------------------------------------------------------------------ http / https */

declare module 'http' {
  import { EventEmitter } from 'events';
  import { Readable, Writable } from 'stream';
  import { URL } from 'url';

  interface IncomingHttpHeaders {
    [header: string]: string | string[] | undefined;
    accept?: string;
    authorization?: string;
    'content-length'?: string;
    'content-type'?: string;
    cookie?: string;
    host?: string;
    origin?: string;
    'user-agent'?: string;
    'set-cookie'?: string[];
  }
  interface OutgoingHttpHeaders {
    [header: string]: number | string | string[] | undefined;
  }
  interface ServerOptions {
    keepAliveTimeout?: number;
    requestTimeout?: number;
  }
  interface ListenOptions { port?: number; host?: string; backlog?: number }
  interface AddressInfo { address: string; family: string; port: number }
  interface RequestOptions {
    protocol?: string | null;
    host?: string | null;
    hostname?: string | null;
    port?: number | string | null;
    path?: string | null;
    method?: string;
    headers?: OutgoingHttpHeaders;
    auth?: string | null;
    timeout?: number;
    agent?: Agent | boolean;
  }

  class Agent {
    constructor(opts?: object);
    maxSockets: number;
    destroy(): void;
  }

  class IncomingMessage extends Readable {
    constructor(socket?: object);
    aborted: boolean;
    httpVersion: string;
    httpVersionMajor: number;
    httpVersionMinor: number;
    complete: boolean;
    headers: IncomingHttpHeaders;
    rawHeaders: string[];
    trailers: { [key: string]: string | undefined };
    method?: string;
    url?: string;
    statusCode?: number;
    statusMessage?: string;
    socket: { remoteAddress?: string; remotePort?: number; remoteFamily?: string; encrypted?: boolean; localPort?: number; destroy(): void };
    setTimeout(msecs: number, callback?: () => void): this;
  }

  class ServerResponse extends Writable {
    constructor(req: IncomingMessage);
    req: IncomingMessage;
    statusCode: number;
    statusMessage: string;
    readonly headersSent: boolean;
    sendDate: boolean;
    finished: boolean;
    setHeader(name: string, value: number | string | ReadonlyArray<string>): this;
    getHeader(name: string): number | string | string[] | undefined;
    getHeaders(): OutgoingHttpHeaders;
    getHeaderNames(): string[];
    hasHeader(name: string): boolean;
    removeHeader(name: string): void;
    appendHeader(name: string, value: string | ReadonlyArray<string>): this;
    writeHead(statusCode: number, statusMessage?: string, headers?: OutgoingHttpHeaders): this;
    writeHead(statusCode: number, headers?: OutgoingHttpHeaders): this;
    flushHeaders(): void;
    setTimeout(msecs: number, callback?: () => void): this;
  }

  class ClientRequest extends Writable {
    aborted: boolean;
    method: string;
    path: string;
    host: string;
    setHeader(name: string, value: number | string | ReadonlyArray<string>): this;
    getHeader(name: string): number | string | string[] | undefined;
    removeHeader(name: string): void;
    setTimeout(timeout: number, callback?: () => void): this;
    abort(): void;
    on(event: 'response', listener: (response: IncomingMessage) => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: 'close', listener: () => void): this;
    on(event: 'finish', listener: () => void): this;
    on(event: 'timeout', listener: () => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'response', listener: (response: IncomingMessage) => void): this;
    once(event: 'error', listener: (err: Error) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  type RequestListener = (req: IncomingMessage, res: ServerResponse) => void;

  class Server extends EventEmitter {
    constructor(requestListener?: RequestListener);
    constructor(options: ServerOptions, requestListener?: RequestListener);
    readonly listening: boolean;
    timeout: number;
    keepAliveTimeout: number;
    headersTimeout: number;
    requestTimeout: number;
    listen(port?: number, hostname?: string, backlog?: number, listeningListener?: () => void): this;
    listen(port?: number, hostname?: string, listeningListener?: () => void): this;
    listen(port?: number, listeningListener?: () => void): this;
    listen(options: ListenOptions, listeningListener?: () => void): this;
    listen(listeningListener?: () => void): this;
    close(callback?: (err?: Error) => void): this;
    address(): AddressInfo | string | null;
    setTimeout(msecs?: number, callback?: () => void): this;
    closeAllConnections(): void;
    closeIdleConnections(): void;
    ref(): this;
    unref(): this;
    on(event: 'request', listener: RequestListener): this;
    on(event: 'listening', listener: () => void): this;
    on(event: 'close', listener: () => void): this;
    on(event: 'error', listener: (err: NodeJS.ErrnoException) => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'request', listener: RequestListener): this;
    once(event: 'listening', listener: () => void): this;
    once(event: 'close', listener: () => void): this;
    once(event: 'error', listener: (err: NodeJS.ErrnoException) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  function createServer(requestListener?: RequestListener): Server;
  function createServer(options: ServerOptions, requestListener?: RequestListener): Server;
  function request(options: RequestOptions | string | URL, callback?: (res: IncomingMessage) => void): ClientRequest;
  function request(url: string | URL, options: RequestOptions, callback?: (res: IncomingMessage) => void): ClientRequest;
  function get(options: RequestOptions | string | URL, callback?: (res: IncomingMessage) => void): ClientRequest;
  function get(url: string | URL, options: RequestOptions, callback?: (res: IncomingMessage) => void): ClientRequest;
  function validateHeaderName(name: string): void;

  const STATUS_CODES: { [errorCode: number]: string | undefined; [errorCode: string]: string | undefined };
  const METHODS: string[];
  const maxHeaderSize: number;
  const globalAgent: Agent;

  export {
    IncomingHttpHeaders, OutgoingHttpHeaders, ServerOptions, ListenOptions, AddressInfo, RequestOptions, RequestListener,
    Agent, IncomingMessage, ServerResponse, ClientRequest, Server, createServer, request, get, validateHeaderName,
    STATUS_CODES, METHODS, maxHeaderSize, globalAgent
  };
}
declare module 'node:http' {
  export * from 'http';
}
declare module 'https' {
  import * as http from 'http';
  import { URL } from 'url';
  type RequestOptions = http.RequestOptions;
  class Agent extends http.Agent {}
  class Server extends http.Server {}
  function createServer(requestListener?: http.RequestListener): Server;
  function createServer(options: http.ServerOptions, requestListener?: http.RequestListener): Server;
  function request(options: RequestOptions | string | URL, callback?: (res: http.IncomingMessage) => void): http.ClientRequest;
  function request(url: string | URL, options: RequestOptions, callback?: (res: http.IncomingMessage) => void): http.ClientRequest;
  function get(options: RequestOptions | string | URL, callback?: (res: http.IncomingMessage) => void): http.ClientRequest;
  function get(url: string | URL, options: RequestOptions, callback?: (res: http.IncomingMessage) => void): http.ClientRequest;
  const globalAgent: Agent;
  export { RequestOptions, Agent, Server, createServer, request, get, globalAgent };
}
declare module 'node:https' {
  export * from 'https';
}

/* ------------------------------------------------------------------------------------------ crypto */

declare module 'crypto' {
  type BinaryToTextEncoding = 'base64' | 'base64url' | 'hex';
  type BinaryLike = string | Uint8Array;
  type UUID = `${string}-${string}-${string}-${string}-${string}`;

  interface Hash {
    update(data: BinaryLike): this;
    update(data: string, inputEncoding: BufferEncoding): this;
    digest(): Buffer;
    digest(encoding: BinaryToTextEncoding): string;
  }
  interface Hmac {
    update(data: BinaryLike): this;
    update(data: string, inputEncoding: BufferEncoding): this;
    digest(): Buffer;
    digest(encoding: BinaryToTextEncoding): string;
  }

  function createHash(algorithm: string): Hash;
  function createHmac(algorithm: string, key: BinaryLike): Hmac;
  function randomBytes(size: number): Buffer;
  function randomBytes(size: number, callback: (err: Error | null, buf: Buffer) => void): void;
  function randomUUID(): UUID;
  function randomInt(max: number): number;
  function randomInt(min: number, max: number): number;
  function getRandomValues<T extends ArrayBufferView | null>(typedArray: T): T;
  function pbkdf2Sync(password: BinaryLike, salt: BinaryLike, iterations: number, keylen: number, digest: string): Buffer;
  function pbkdf2(password: BinaryLike, salt: BinaryLike, iterations: number, keylen: number, digest: string, callback: (err: Error | null, derivedKey: Buffer) => void): void;
  function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
  function getHashes(): string[];
  const webcrypto: Crypto;
  const subtle: SubtleCrypto;

  export {
    BinaryToTextEncoding, BinaryLike, UUID, Hash, Hmac, createHash, createHmac, randomBytes, randomUUID, randomInt,
    getRandomValues, pbkdf2Sync, pbkdf2, timingSafeEqual, getHashes, webcrypto, subtle
  };
}
declare module 'node:crypto' {
  export * from 'crypto';
}

/* ------------------------------------------------------------------------------------------ readline */

declare module 'readline' {
  import { EventEmitter } from 'events';
  import * as promises from 'readline/promises';

  interface ReadLineOptions {
    input: NodeJS.ReadableStream;
    output?: NodeJS.WritableStream;
    prompt?: string;
    terminal?: boolean;
    crlfDelay?: number;
    historySize?: number;
  }

  class Interface extends EventEmitter {
    constructor(options: ReadLineOptions);
    constructor(input: NodeJS.ReadableStream, output?: NodeJS.WritableStream);
    readonly terminal: boolean;
    readonly line: string;
    readonly closed: boolean;
    setPrompt(prompt: string): void;
    getPrompt(): string;
    prompt(preserveCursor?: boolean): void;
    question(query: string, callback: (answer: string) => void): void;
    question(query: string, options: { signal?: AbortSignal }, callback: (answer: string) => void): void;
    pause(): this;
    resume(): this;
    close(): void;
    write(data: string): void;
    getCursorPos(): { rows: number; cols: number };
    [Symbol.asyncIterator](): AsyncIterableIterator<string>;
    on(event: 'close', listener: () => void): this;
    on(event: 'line', listener: (input: string) => void): this;
    on(event: 'pause', listener: () => void): this;
    on(event: 'resume', listener: () => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'close', listener: () => void): this;
    once(event: 'line', listener: (input: string) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }

  function createInterface(options: ReadLineOptions): Interface;
  function createInterface(input: NodeJS.ReadableStream, output?: NodeJS.WritableStream): Interface;
  function clearLine(stream: NodeJS.WritableStream, dir: -1 | 0 | 1, callback?: () => void): boolean;
  function clearScreenDown(stream: NodeJS.WritableStream, callback?: () => void): boolean;
  function cursorTo(stream: NodeJS.WritableStream, x: number, y?: number, callback?: () => void): boolean;
  function moveCursor(stream: NodeJS.WritableStream, dx: number, dy: number, callback?: () => void): boolean;
  function emitKeypressEvents(stream: NodeJS.ReadableStream): void;

  export { ReadLineOptions, Interface, createInterface, clearLine, clearScreenDown, cursorTo, moveCursor, emitKeypressEvents, promises };
}
declare module 'node:readline' {
  export * from 'readline';
}
declare module 'readline/promises' {
  import { EventEmitter } from 'events';
  import { ReadLineOptions } from 'readline';

  class Interface extends EventEmitter {
    constructor(options: ReadLineOptions);
    constructor(input: NodeJS.ReadableStream, output?: NodeJS.WritableStream);
    readonly terminal: boolean;
    readonly line: string;
    readonly closed: boolean;
    setPrompt(prompt: string): void;
    getPrompt(): string;
    prompt(preserveCursor?: boolean): void;
    question(query: string): Promise<string>;
    question(query: string, options: { signal?: AbortSignal }): Promise<string>;
    pause(): this;
    resume(): this;
    close(): void;
    write(data: string): void;
    [Symbol.asyncIterator](): AsyncIterableIterator<string>;
    on(event: 'close', listener: () => void): this;
    on(event: 'line', listener: (input: string) => void): this;
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    once(event: 'close', listener: () => void): this;
    once(event: 'line', listener: (input: string) => void): this;
    once(event: string | symbol, listener: (...args: any[]) => void): this;
  }
  function createInterface(options: ReadLineOptions): Interface;
  function createInterface(input: NodeJS.ReadableStream, output?: NodeJS.WritableStream): Interface;
  export { Interface, createInterface };
}
declare module 'node:readline/promises' {
  export * from 'readline/promises';
}

/* ------------------------------------------------------------------------------------------ url, querystring */

declare module 'url' {
  type URL = globalThis.URL;
  const URL: typeof globalThis.URL;
  type URLSearchParams = globalThis.URLSearchParams;
  const URLSearchParams: typeof globalThis.URLSearchParams;

  interface UrlObject {
    protocol?: string | null;
    slashes?: boolean | null;
    auth?: string | null;
    host?: string | null;
    port?: string | number | null;
    hostname?: string | null;
    hash?: string | null;
    search?: string | null;
    query?: string | { [key: string]: string | string[] | undefined } | null;
    pathname?: string | null;
    path?: string | null;
    href?: string;
  }
  interface Url extends UrlObject {
    protocol: string | null;
    slashes: boolean | null;
    auth: string | null;
    host: string | null;
    port: string | null;
    hostname: string | null;
    hash: string | null;
    search: string | null;
    query: string | { [key: string]: string | string[] | undefined } | null;
    pathname: string | null;
    path: string | null;
    href: string;
  }
  function parse(urlStr: string, parseQueryString?: boolean): Url;
  function format(urlObject: UrlObject | URL | string): string;
  function resolve(from: string, to: string): string;
  function fileURLToPath(url: string | URL): string;
  function pathToFileURL(path: string): URL;

  export { URL, URLSearchParams, UrlObject, Url, parse, format, resolve, fileURLToPath, pathToFileURL };
}
declare module 'node:url' {
  export * from 'url';
}
declare module 'querystring' {
  interface ParsedUrlQuery {
    [key: string]: string | string[] | undefined;
  }
  interface ParsedUrlQueryInput {
    [key: string]: string | number | boolean | ReadonlyArray<string | number | boolean> | null | undefined;
  }
  function parse(str: string, sep?: string, eq?: string): ParsedUrlQuery;
  function stringify(obj?: ParsedUrlQueryInput, sep?: string, eq?: string): string;
  function escape(str: string): string;
  function unescape(str: string): string;
  export { ParsedUrlQuery, ParsedUrlQueryInput, parse, stringify, escape, unescape };
}
declare module 'node:querystring' {
  export * from 'querystring';
}

/* ------------------------------------------------------------------------------------------ buffer, string_decoder */

declare module 'buffer' {
  type Buffer = globalThis.Buffer;
  const Buffer: BufferConstructor;
  const kMaxLength: number;
  const constants: { MAX_LENGTH: number };
  function atob(data: string): string;
  function btoa(data: string): string;
  export { Buffer, kMaxLength, constants, atob, btoa };
}
declare module 'node:buffer' {
  export * from 'buffer';
}
declare module 'string_decoder' {
  class StringDecoder {
    constructor(encoding?: BufferEncoding);
    readonly encoding: BufferEncoding;
    write(buffer: Uint8Array): string;
    end(buffer?: Uint8Array): string;
  }
  export { StringDecoder };
}
declare module 'node:string_decoder' {
  export * from 'string_decoder';
}

/* ------------------------------------------------------------------------------------------ timers, perf_hooks */

declare module 'timers' {
  function setTimeout(callback: (...args: any[]) => void, ms?: number, ...args: any[]): NodeJS.Timeout;
  function setInterval(callback: (...args: any[]) => void, ms?: number, ...args: any[]): NodeJS.Timeout;
  function setImmediate(callback: (...args: any[]) => void, ...args: any[]): NodeJS.Immediate;
  function clearTimeout(timeout: NodeJS.Timeout | string | number | undefined): void;
  function clearInterval(interval: NodeJS.Timeout | string | number | undefined): void;
  function clearImmediate(immediate: NodeJS.Immediate | undefined): void;
  export { setTimeout, setInterval, setImmediate, clearTimeout, clearInterval, clearImmediate };
}
declare module 'node:timers' {
  export * from 'timers';
}
declare module 'timers/promises' {
  function setTimeout<T = void>(delay?: number, value?: T): Promise<T>;
  function setImmediate<T = void>(value?: T): Promise<T>;
  function setInterval<T = void>(delay?: number, value?: T): AsyncIterableIterator<T>;
  const scheduler: { wait(delay: number): Promise<void> };
  export { setTimeout, setImmediate, setInterval, scheduler };
}
declare module 'node:timers/promises' {
  export * from 'timers/promises';
}
declare module 'perf_hooks' {
  const performance: Performance;
  const PerformanceObserver: typeof globalThis.PerformanceObserver;
  export { performance, PerformanceObserver };
}
declare module 'node:perf_hooks' {
  export * from 'perf_hooks';
}

/* ------------------------------------------------------------------------------------------ node:test */

declare module 'node:test' {
  type TestFn = (t: TestContext) => void | Promise<void>;
  type SuiteFn = (s: SuiteContext) => void | Promise<void>;
  type HookFn = () => void | Promise<void>;

  interface TestOptions {
    concurrency?: number | boolean;
    only?: boolean;
    skip?: boolean | string;
    todo?: boolean | string;
    timeout?: number;
    signal?: AbortSignal;
  }
  interface HookOptions { timeout?: number; signal?: AbortSignal }

  interface MockFunctionCall {
    arguments: unknown[];
    result: unknown;
    error: unknown;
    target: unknown;
    this: unknown;
  }
  interface MockFunctionContext {
    readonly calls: MockFunctionCall[];
    callCount(): number;
    mockImplementation(implementation: Function): void;
    mockImplementationOnce(implementation: Function, onCall?: number): void;
    resetCalls(): void;
    restore(): void;
  }
  type Mock<F extends Function> = F & { mock: MockFunctionContext };

  class MockTracker {
    fn<F extends Function = (...args: any[]) => any>(original?: F, implementation?: F): Mock<F>;
    method<T extends object, K extends keyof T>(object: T, methodName: K, implementation?: Function): Mock<Extract<T[K], Function>>;
    getter<T extends object, K extends keyof T>(object: T, methodName: K, implementation?: Function): Mock<() => T[K]>;
    reset(): void;
    restoreAll(): void;
  }

  interface TestContext {
    readonly name: string;
    readonly mock: MockTracker;
    readonly signal: AbortSignal;
    test(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    test(name?: string, fn?: TestFn): Promise<void>;
    test(fn?: TestFn): Promise<void>;
    diagnostic(message: string): void;
    skip(message?: string): void;
    todo(message?: string): void;
    before(fn?: HookFn, options?: HookOptions): void;
    after(fn?: HookFn, options?: HookOptions): void;
    beforeEach(fn?: HookFn, options?: HookOptions): void;
    afterEach(fn?: HookFn, options?: HookOptions): void;
  }
  interface SuiteContext {
    readonly name: string;
  }

  function test(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
  function test(name?: string, fn?: TestFn): Promise<void>;
  function test(options?: TestOptions, fn?: TestFn): Promise<void>;
  function test(fn?: TestFn): Promise<void>;
  namespace test {
    function test(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function test(name?: string, fn?: TestFn): Promise<void>;
    function skip(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function skip(name?: string, fn?: TestFn): Promise<void>;
    function todo(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function todo(name?: string, fn?: TestFn): Promise<void>;
    function only(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function only(name?: string, fn?: TestFn): Promise<void>;
    function describe(name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
    function describe(name?: string, fn?: SuiteFn): Promise<void>;
    function it(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function it(name?: string, fn?: TestFn): Promise<void>;
    function before(fn?: HookFn, options?: HookOptions): void;
    function after(fn?: HookFn, options?: HookOptions): void;
    function beforeEach(fn?: HookFn, options?: HookOptions): void;
    function afterEach(fn?: HookFn, options?: HookOptions): void;
    const mock: MockTracker;
  }

  function describe(name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
  function describe(name?: string, fn?: SuiteFn): Promise<void>;
  function describe(fn?: SuiteFn): Promise<void>;
  namespace describe {
    function skip(name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
    function skip(name?: string, fn?: SuiteFn): Promise<void>;
    function todo(name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
    function todo(name?: string, fn?: SuiteFn): Promise<void>;
    function only(name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
    function only(name?: string, fn?: SuiteFn): Promise<void>;
  }
  function it(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
  function it(name?: string, fn?: TestFn): Promise<void>;
  function it(fn?: TestFn): Promise<void>;
  namespace it {
    function skip(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function skip(name?: string, fn?: TestFn): Promise<void>;
    function todo(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function todo(name?: string, fn?: TestFn): Promise<void>;
    function only(name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
    function only(name?: string, fn?: TestFn): Promise<void>;
  }
  function before(fn?: HookFn, options?: HookOptions): void;
  function after(fn?: HookFn, options?: HookOptions): void;
  function beforeEach(fn?: HookFn, options?: HookOptions): void;
  function afterEach(fn?: HookFn, options?: HookOptions): void;
  const mock: MockTracker;

  export default test;
  export {
    test, describe, it, before, after, beforeEach, afterEach, mock, MockTracker, Mock, MockFunctionContext, MockFunctionCall,
    TestContext, SuiteContext, TestOptions, HookOptions, TestFn, SuiteFn, HookFn
  };
}
