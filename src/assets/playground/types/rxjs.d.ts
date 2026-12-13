/*
 * Learnbyte playground - RxJS 7.8 typings (compact, no external imports).
 * Good enough for IntelliSense and strict type-checking of typical learner code.
 */
declare module 'rxjs' {
  export interface UnaryFunction<T, R> { (source: T): R; }
  export interface OperatorFunction<T, R> extends UnaryFunction<Observable<T>, Observable<R>> {}
  export interface MonoTypeOperatorFunction<T> extends OperatorFunction<T, T> {}
  export interface Unsubscribable { unsubscribe(): void; }
  export interface SubscriptionLike extends Unsubscribable { unsubscribe(): void; readonly closed: boolean; }
  export type TeardownLogic = Subscription | Unsubscribable | (() => void) | void;
  export interface Observer<T> { next: (value: T) => void; error: (err: any) => void; complete: () => void; }
  export interface Subscribable<T> { subscribe(observer: Partial<Observer<T>>): Unsubscribable; }
  export type ObservableInput<T> = Observable<T> | PromiseLike<T> | ArrayLike<T> | Iterable<T> | AsyncIterable<T>;
  export type ObservedValueOf<O> = O extends ObservableInput<infer T> ? T : never;
  export type ObservableInputTuple<T> = { [K in keyof T]: ObservableInput<T[K]> };
  export type ValueFromArray<A extends readonly unknown[]> = A extends Array<infer T> ? T : never;
  export type Cons<X, Y extends readonly any[]> = ((arg: X, ...rest: Y) => any) extends (...args: infer U) => any ? U : never;
  export type ObservableLike<T> = Observable<T>;
  export interface SchedulerLike {
    now(): number;
    schedule<T>(work: (this: any, state?: T) => void, delay?: number, state?: T): Subscription;
  }
  export interface TimestampProvider { now(): number; }

  export class Subscription implements SubscriptionLike {
    static EMPTY: Subscription;
    constructor(initialTeardown?: () => void);
    closed: boolean;
    unsubscribe(): void;
    add(teardown: TeardownLogic): void;
    remove(teardown: Exclude<TeardownLogic, void>): void;
  }
  export class Subscriber<T> extends Subscription implements Observer<T> {
    protected isStopped: boolean;
    protected destination: Observer<any> | Subscriber<any>;
    constructor(destination?: Subscriber<any> | Observer<any>);
    next(value?: T): void;
    error(err?: any): void;
    complete(): void;
  }

  export class Observable<T> implements Subscribable<T> {
    constructor(subscribe?: (this: Observable<T>, subscriber: Subscriber<T>) => TeardownLogic);
    source: Observable<any> | undefined;
    operator: any;
    static create: (...args: any[]) => any;
    lift<R>(operator?: any): Observable<R>;
    subscribe(observerOrNext?: Partial<Observer<T>> | ((value: T) => void)): Subscription;
    /** @deprecated Instead of passing separate callback arguments, use an observer argument. */
    subscribe(next?: ((value: T) => void) | null, error?: ((error: any) => void) | null, complete?: (() => void) | null): Subscription;
    forEach(next: (value: T) => void): Promise<void>;
    pipe(): Observable<T>;
    pipe<A>(op1: OperatorFunction<T, A>): Observable<A>;
    pipe<A, B>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>): Observable<B>;
    pipe<A, B, C>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>): Observable<C>;
    pipe<A, B, C, D>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>): Observable<D>;
    pipe<A, B, C, D, E>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>, op5: OperatorFunction<D, E>): Observable<E>;
    pipe<A, B, C, D, E, F>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>, op5: OperatorFunction<D, E>, op6: OperatorFunction<E, F>): Observable<F>;
    pipe<A, B, C, D, E, F, G>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>, op5: OperatorFunction<D, E>, op6: OperatorFunction<E, F>, op7: OperatorFunction<F, G>): Observable<G>;
    pipe<A, B, C, D, E, F, G, H>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>, op5: OperatorFunction<D, E>, op6: OperatorFunction<E, F>, op7: OperatorFunction<F, G>, op8: OperatorFunction<G, H>): Observable<H>;
    pipe<A, B, C, D, E, F, G, H, I>(op1: OperatorFunction<T, A>, op2: OperatorFunction<A, B>, op3: OperatorFunction<B, C>, op4: OperatorFunction<C, D>, op5: OperatorFunction<D, E>, op6: OperatorFunction<E, F>, op7: OperatorFunction<F, G>, op8: OperatorFunction<G, H>, op9: OperatorFunction<H, I>): Observable<I>;
    toPromise(): Promise<T | undefined>;
  }

  export class Subject<T> extends Observable<T> implements SubscriptionLike {
    closed: boolean;
    observers: Observer<T>[];
    readonly observed: boolean;
    constructor();
    next(value: T): void;
    error(err: any): void;
    complete(): void;
    unsubscribe(): void;
    asObservable(): Observable<T>;
  }
  export class BehaviorSubject<T> extends Subject<T> {
    constructor(initialValue: T);
    get value(): T;
    getValue(): T;
  }
  export class ReplaySubject<T> extends Subject<T> {
    constructor(bufferSize?: number, windowTime?: number, timestampProvider?: TimestampProvider);
  }
  export class AsyncSubject<T> extends Subject<T> {}
  export class ConnectableObservable<T> extends Observable<T> {}
  export class Notification<T> {
    kind: 'N' | 'E' | 'C';
    value?: T;
    error?: any;
  }

  export const EMPTY: Observable<never>;
  export const NEVER: Observable<never>;
  export const asyncScheduler: SchedulerLike;
  export const asapScheduler: SchedulerLike;
  export const queueScheduler: SchedulerLike;
  export const animationFrameScheduler: SchedulerLike;

  export function of<T>(value: T): Observable<T>;
  export function of<T extends readonly unknown[]>(...values: T): Observable<T[number]>;
  export function from<O extends ObservableInput<any>>(input: O): Observable<ObservedValueOf<O>>;
  export function interval(period?: number, scheduler?: SchedulerLike): Observable<number>;
  export function timer(dueTime?: number | Date, intervalOrScheduler?: number | SchedulerLike): Observable<number>;
  export function range(start: number, count?: number): Observable<number>;
  export function fromEvent<T = Event>(target: any, eventName: string, options?: any): Observable<T>;
  export function fromEventPattern<T>(add: (handler: (...args: any[]) => void) => any, remove?: (handler: (...args: any[]) => void, signal?: any) => void): Observable<T>;
  export function merge<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A[number]>;
  export function concat<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A[number]>;
  export function race<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A[number]>;
  export function combineLatest<A extends readonly unknown[]>(sources: readonly [...ObservableInputTuple<A>]): Observable<A>;
  export function combineLatest<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A>;
  export function combineLatest<T extends Record<string, ObservableInput<any>>>(sourcesObject: T): Observable<{ [K in keyof T]: ObservedValueOf<T[K]> }>;
  export function forkJoin<A extends readonly unknown[]>(sources: readonly [...ObservableInputTuple<A>]): Observable<A>;
  export function forkJoin<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A>;
  export function forkJoin<T extends Record<string, ObservableInput<any>>>(sourcesObject: T): Observable<{ [K in keyof T]: ObservedValueOf<T[K]> }>;
  export function zip<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A>;
  export function throwError(errorFactory: () => any): Observable<never>;
  export function defer<R extends ObservableInput<any>>(observableFactory: () => R): Observable<ObservedValueOf<R>>;
  export function iif<T, F>(condition: () => boolean, trueResult: ObservableInput<T>, falseResult: ObservableInput<F>): Observable<T | F>;
  export function generate<T, S>(initialState: S, condition: (s: S) => boolean, iterate: (s: S) => S, resultSelector: (s: S) => T): Observable<T>;
  export function firstValueFrom<T, D = T>(source: Observable<T>, config?: { defaultValue: D }): Promise<T | D>;
  export function lastValueFrom<T, D = T>(source: Observable<T>, config?: { defaultValue: D }): Promise<T | D>;
  export function isObservable(obj: any): obj is Observable<unknown>;
  export function noop(): void;
  export function identity<T>(x: T): T;
  export function pipe<T>(): UnaryFunction<T, T>;
  export function pipe<T, A>(fn1: UnaryFunction<T, A>): UnaryFunction<T, A>;
  export function pipe<T, A, B>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>): UnaryFunction<T, B>;
  export function pipe<T, A, B, C>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>): UnaryFunction<T, C>;
  export function pipe<T, A, B, C, D>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>): UnaryFunction<T, D>;
  export function pipe<T, A, B, C, D, E>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>, fn5: UnaryFunction<D, E>): UnaryFunction<T, E>;
  export function pipe<T, A, B, C, D, E, F>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>, fn5: UnaryFunction<D, E>, fn6: UnaryFunction<E, F>): UnaryFunction<T, F>;
  export function pipe<T, A, B, C, D, E, F, G>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>, fn5: UnaryFunction<D, E>, fn6: UnaryFunction<E, F>, fn7: UnaryFunction<F, G>): UnaryFunction<T, G>;
  export function pipe<T, A, B, C, D, E, F, G, H>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>, fn5: UnaryFunction<D, E>, fn6: UnaryFunction<E, F>, fn7: UnaryFunction<F, G>, fn8: UnaryFunction<G, H>): UnaryFunction<T, H>;
  export function pipe<T, A, B, C, D, E, F, G, H, I>(fn1: UnaryFunction<T, A>, fn2: UnaryFunction<A, B>, fn3: UnaryFunction<B, C>, fn4: UnaryFunction<C, D>, fn5: UnaryFunction<D, E>, fn6: UnaryFunction<E, F>, fn7: UnaryFunction<F, G>, fn8: UnaryFunction<G, H>, fn9: UnaryFunction<H, I>): UnaryFunction<T, I>;
  export function connectable<T>(source: ObservableInput<T>): ConnectableObservable<T>;
  export function partition<T>(source: ObservableInput<T>, predicate: (value: T, index: number) => boolean): [Observable<T>, Observable<T>];
  export function onErrorResumeNext<A extends readonly unknown[]>(...sources: [...ObservableInputTuple<A>]): Observable<A[number]>;

  export * from 'rxjs/operators';
}

declare module 'rxjs/operators' {
  import { Observable, ObservableInput, ObservedValueOf, OperatorFunction, MonoTypeOperatorFunction, ObservableInputTuple, Cons, SchedulerLike, Subscription, Subject } from 'rxjs';

  export interface TapObserver<T> { next: (value: T) => void; error: (err: any) => void; complete: () => void; subscribe: () => void; unsubscribe: () => void; finalize: () => void; }
  export interface RetryConfig { count?: number; delay?: number | ((error: any, retryCount: number) => ObservableInput<any>); resetOnSuccess?: boolean; }
  export interface ShareReplayConfig { bufferSize?: number; windowTime?: number; refCount: boolean; scheduler?: SchedulerLike; }
  export interface TimeInterval<T> { value: T; interval: number; }
  export interface Timestamp<T> { value: T; timestamp: number; }
  export interface ConnectConfig<T> { connector: () => Subject<T>; }
  export interface ShareConfig<T> { connector?: () => Subject<T>; resetOnError?: boolean | ((error: any) => ObservableInput<any>); resetOnComplete?: boolean | (() => ObservableInput<any>); resetOnRefCountZero?: boolean | (() => ObservableInput<any>); }

  export function map<T, R>(project: (value: T, index: number) => R): OperatorFunction<T, R>;
  export function mapTo<R>(value: R): OperatorFunction<unknown, R>;
  export function filter<T, S extends T>(predicate: (value: T, index: number) => value is S): OperatorFunction<T, S>;
  export function filter<T>(predicate: (value: T, index: number) => boolean): MonoTypeOperatorFunction<T>;
  export function tap<T>(observerOrNext?: Partial<TapObserver<T>> | ((value: T) => void)): MonoTypeOperatorFunction<T>;
  export function tap<T>(next?: ((value: T) => void) | null, error?: ((error: any) => void) | null, complete?: (() => void) | null): MonoTypeOperatorFunction<T>;
  export function switchMap<T, O extends ObservableInput<any>>(project: (value: T, index: number) => O): OperatorFunction<T, ObservedValueOf<O>>;
  export function mergeMap<T, O extends ObservableInput<any>>(project: (value: T, index: number) => O, concurrent?: number): OperatorFunction<T, ObservedValueOf<O>>;
  export function flatMap<T, O extends ObservableInput<any>>(project: (value: T, index: number) => O, concurrent?: number): OperatorFunction<T, ObservedValueOf<O>>;
  export function concatMap<T, O extends ObservableInput<any>>(project: (value: T, index: number) => O): OperatorFunction<T, ObservedValueOf<O>>;
  export function exhaustMap<T, O extends ObservableInput<any>>(project: (value: T, index: number) => O): OperatorFunction<T, ObservedValueOf<O>>;
  export function catchError<T, O extends ObservableInput<any>>(selector: (err: any, caught: Observable<T>) => O): OperatorFunction<T, T | ObservedValueOf<O>>;
  export function retry<T>(count?: number | RetryConfig): MonoTypeOperatorFunction<T>;
  export function debounceTime<T>(dueTime: number, scheduler?: SchedulerLike): MonoTypeOperatorFunction<T>;
  export function debounce<T>(durationSelector: (value: T) => ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function throttleTime<T>(duration: number, scheduler?: SchedulerLike, config?: { leading?: boolean; trailing?: boolean }): MonoTypeOperatorFunction<T>;
  export function auditTime<T>(duration: number, scheduler?: SchedulerLike): MonoTypeOperatorFunction<T>;
  export function sampleTime<T>(period: number, scheduler?: SchedulerLike): MonoTypeOperatorFunction<T>;
  export function distinctUntilChanged<T>(comparator?: (previous: T, current: T) => boolean): MonoTypeOperatorFunction<T>;
  export function distinctUntilChanged<T, K>(comparator: (previous: K, current: K) => boolean, keySelector: (value: T) => K): MonoTypeOperatorFunction<T>;
  export function distinctUntilKeyChanged<T>(key: keyof T): MonoTypeOperatorFunction<T>;
  export function distinct<T, K>(keySelector?: (value: T) => K, flushes?: ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function take<T>(count: number): MonoTypeOperatorFunction<T>;
  export function takeLast<T>(count: number): MonoTypeOperatorFunction<T>;
  export function takeUntil<T>(notifier: ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function takeWhile<T, S extends T>(predicate: (value: T, index: number) => value is S, inclusive?: boolean): OperatorFunction<T, S>;
  export function takeWhile<T>(predicate: (value: T, index: number) => boolean, inclusive?: boolean): MonoTypeOperatorFunction<T>;
  export function skip<T>(count: number): MonoTypeOperatorFunction<T>;
  export function skipUntil<T>(notifier: ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function skipWhile<T>(predicate: (value: T, index: number) => boolean): MonoTypeOperatorFunction<T>;
  export function startWith<T, D>(value: D): OperatorFunction<T, T | D>;
  export function endWith<T, D>(value: D): OperatorFunction<T, T | D>;
  export function scan<V, A = V>(accumulator: (acc: A | V, value: V, index: number) => A): OperatorFunction<V, V | A>;
  export function scan<V, A>(accumulator: (acc: A, value: V, index: number) => A, seed: A): OperatorFunction<V, A>;
  export function reduce<V, A = V>(accumulator: (acc: A | V, value: V, index: number) => A): OperatorFunction<V, V | A>;
  export function reduce<V, A>(accumulator: (acc: A, value: V, index: number) => A, seed: A): OperatorFunction<V, A>;
  export function finalize<T>(callback: () => void): MonoTypeOperatorFunction<T>;
  export function shareReplay<T>(config: ShareReplayConfig): MonoTypeOperatorFunction<T>;
  export function shareReplay<T>(bufferSize?: number, windowTime?: number, scheduler?: SchedulerLike): MonoTypeOperatorFunction<T>;
  export function share<T>(options?: ShareConfig<T>): MonoTypeOperatorFunction<T>;
  export function delay<T>(due: number | Date, scheduler?: SchedulerLike): MonoTypeOperatorFunction<T>;
  export function delayWhen<T>(delayDurationSelector: (value: T, index: number) => ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function combineLatestWith<T, A extends readonly unknown[]>(...otherSources: [...ObservableInputTuple<A>]): OperatorFunction<T, Cons<T, A>>;
  export function mergeWith<T, A extends readonly unknown[]>(...otherSources: [...ObservableInputTuple<A>]): OperatorFunction<T, T | A[number]>;
  export function concatWith<T, A extends readonly unknown[]>(...otherSources: [...ObservableInputTuple<A>]): OperatorFunction<T, T | A[number]>;
  export function zipWith<T, A extends readonly unknown[]>(...otherInputs: [...ObservableInputTuple<A>]): OperatorFunction<T, Cons<T, A>>;
  export function withLatestFrom<T, A extends readonly unknown[]>(...inputs: [...ObservableInputTuple<A>]): OperatorFunction<T, [T, ...A]>;
  export function toArray<T>(): OperatorFunction<T, T[]>;
  export function first<T, D = T>(predicate?: ((value: T, index: number, source: Observable<T>) => boolean) | null, defaultValue?: D): OperatorFunction<T, T | D>;
  export function last<T, D = T>(predicate?: ((value: T, index: number, source: Observable<T>) => boolean) | null, defaultValue?: D): OperatorFunction<T, T | D>;
  export function single<T>(predicate?: (value: T, index: number, source: Observable<T>) => boolean): MonoTypeOperatorFunction<T>;
  export function bufferTime<T>(bufferTimeSpan: number, bufferCreationInterval?: number | null, maxBufferSize?: number, scheduler?: SchedulerLike): OperatorFunction<T, T[]>;
  export function buffer<T>(closingNotifier: ObservableInput<any>): OperatorFunction<T, T[]>;
  export function bufferCount<T>(bufferSize: number, startBufferEvery?: number | null): OperatorFunction<T, T[]>;
  export function pairwise<T>(): OperatorFunction<T, [T, T]>;
  export function count<T>(predicate?: (value: T, index: number) => boolean): OperatorFunction<T, number>;
  export function min<T>(comparer?: (x: T, y: T) => number): MonoTypeOperatorFunction<T>;
  export function max<T>(comparer?: (x: T, y: T) => number): MonoTypeOperatorFunction<T>;
  export function every<T>(predicate: (value: T, index: number, source: Observable<T>) => boolean): OperatorFunction<T, boolean>;
  export function find<T>(predicate: (value: T, index: number, source: Observable<T>) => boolean): OperatorFunction<T, T | undefined>;
  export function isEmpty<T>(): OperatorFunction<T, boolean>;
  export function ignoreElements(): OperatorFunction<unknown, never>;
  export function defaultIfEmpty<T, R>(defaultValue: R): OperatorFunction<T, T | R>;
  export function timeout<T>(config: number | Date | { each?: number; first?: number | Date; with?: (info: any) => ObservableInput<any> }): MonoTypeOperatorFunction<T>;
  export function timestamp<T>(): OperatorFunction<T, Timestamp<T>>;
  export function timeInterval<T>(): OperatorFunction<T, TimeInterval<T>>;
  export function repeat<T>(count?: number | { count?: number; delay?: number }): MonoTypeOperatorFunction<T>;
  export function observeOn<T>(scheduler: SchedulerLike, delay?: number): MonoTypeOperatorFunction<T>;
  export function subscribeOn<T>(scheduler: SchedulerLike, delay?: number): MonoTypeOperatorFunction<T>;
  export function groupBy<T, K>(key: (value: T) => K): OperatorFunction<T, Observable<T>>;
  export function materialize<T>(): OperatorFunction<T, any>;
  export function dematerialize<T>(): OperatorFunction<any, T>;
  export function refCount<T>(): MonoTypeOperatorFunction<T>;
  export function connect<T, O extends ObservableInput<any>>(selector: (shared: Observable<T>) => O, config?: ConnectConfig<T>): OperatorFunction<T, ObservedValueOf<O>>;
  export function exhaust<T>(): OperatorFunction<ObservableInput<T>, T>;
  export function switchAll<T>(): OperatorFunction<ObservableInput<T>, T>;
  export function mergeAll<T>(concurrent?: number): OperatorFunction<ObservableInput<T>, T>;
  export function concatAll<T>(): OperatorFunction<ObservableInput<T>, T>;
  export function expand<T>(project: (value: T, index: number) => ObservableInput<T>, concurrent?: number): MonoTypeOperatorFunction<T>;
  export function sample<T>(notifier: ObservableInput<any>): MonoTypeOperatorFunction<T>;
  export function elementAt<T, D = T>(index: number, defaultValue?: D): OperatorFunction<T, T | D>;
  export function throwIfEmpty<T>(errorFactory?: () => any): MonoTypeOperatorFunction<T>;
  export function retryWhen<T>(notifier: (errors: Observable<any>) => ObservableInput<any>): MonoTypeOperatorFunction<T>;
}

declare module 'rxjs/ajax' {
  import { Observable } from 'rxjs';
  export interface AjaxResponse<T> { status: number; response: T; responseText: string; responseType: string; }
  export const ajax: { <T>(urlOrRequest: string | { url: string; method?: string; headers?: Record<string, any>; body?: any }): Observable<AjaxResponse<T>>; getJSON<T>(url: string, headers?: Record<string, string>): Observable<T>; get<T>(url: string, headers?: Record<string, string>): Observable<AjaxResponse<T>>; post<T>(url: string, body?: any, headers?: Record<string, string>): Observable<AjaxResponse<T>>; };
}
