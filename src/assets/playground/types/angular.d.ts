/*
 * Learnbyte playground - Angular 16 typings (compact subset of the public API).
 * Ambient declarations only, no external imports. RxJS types come from rxjs.d.ts.
 */

declare module '@angular/core' {
  import { Observable, Subject, Subscription, Subscribable, MonoTypeOperatorFunction } from 'rxjs';

  /* ---------------------------------------------------------------- types */
  export interface Type<T> extends Function { new (...args: any[]): T; }
  export interface AbstractType<T> extends Function { prototype: T; }
  export type ProviderToken<T> = Type<T> | AbstractType<T> | InjectionToken<T>;
  export type NgIterable<T> = Array<T> | Iterable<T>;
  export interface TypeProvider extends Type<any> {}
  export interface ValueProvider { provide: any; useValue: any; multi?: boolean; }
  export interface ClassProvider { provide: any; useClass: Type<any>; multi?: boolean; }
  export interface ExistingProvider { provide: any; useExisting: any; multi?: boolean; }
  export interface FactoryProvider { provide: any; useFactory: Function; deps?: any[]; multi?: boolean; }
  export interface ConstructorProvider { provide: Type<any>; deps?: any[]; multi?: boolean; }
  export type StaticProvider = ValueProvider | ExistingProvider | ClassProvider | ConstructorProvider | FactoryProvider | any[];
  export type Provider = TypeProvider | ValueProvider | ClassProvider | ConstructorProvider | ExistingProvider | FactoryProvider | any[];
  export interface EnvironmentProviders { ɵbrand: 'EnvironmentProviders'; }
  export interface ApplicationConfig { providers: Array<Provider | EnvironmentProviders>; }
  export interface ModuleWithProviders<T> { ngModule: Type<T>; providers?: Array<Provider | EnvironmentProviders>; }
  export interface SchemaMetadata { name: string; }
  export const NO_ERRORS_SCHEMA: SchemaMetadata;
  export const CUSTOM_ELEMENTS_SCHEMA: SchemaMetadata;
  export interface Version { full: string; major: string; minor: string; patch: string; }
  export const VERSION: Version;

  /* ---------------------------------------------------------------- decorators */
  export interface DirectiveMetadata {
    selector?: string;
    inputs?: string[];
    outputs?: string[];
    providers?: Provider[];
    exportAs?: string;
    queries?: { [key: string]: any };
    host?: { [key: string]: string };
    standalone?: boolean;
    jit?: true;
  }
  export interface ComponentMetadata extends DirectiveMetadata {
    changeDetection?: ChangeDetectionStrategy;
    viewProviders?: Provider[];
    moduleId?: string;
    template?: string;
    /** Not supported in the playground: use an inline `template`. */
    templateUrl?: string;
    /** Not supported in the playground: use `styles`. */
    styleUrls?: string[];
    styles?: string[];
    animations?: any[];
    encapsulation?: ViewEncapsulation;
    interpolation?: [string, string];
    preserveWhitespaces?: boolean;
    imports?: ReadonlyArray<Type<any> | ReadonlyArray<any> | ModuleWithProviders<any>>;
    schemas?: SchemaMetadata[];
  }
  export interface Component extends ComponentMetadata {}
  export interface Directive extends DirectiveMetadata {}
  export function Component(meta: ComponentMetadata): ClassDecorator;
  export function Directive(meta?: DirectiveMetadata): ClassDecorator;
  export function Pipe(meta: { name: string; pure?: boolean; standalone?: boolean }): ClassDecorator;
  export function Injectable(meta?: { providedIn?: Type<any> | 'root' | 'platform' | 'any' | null; useClass?: Type<any>; useValue?: any; useFactory?: Function; useExisting?: any; deps?: any[] }): ClassDecorator;
  export interface NgModuleMetadata {
    providers?: Array<Provider | EnvironmentProviders>;
    declarations?: Array<Type<any> | ReadonlyArray<any>>;
    imports?: Array<Type<any> | ModuleWithProviders<{}> | ReadonlyArray<any>>;
    exports?: Array<Type<any> | ReadonlyArray<any>>;
    bootstrap?: Array<Type<any> | ReadonlyArray<any>>;
    schemas?: Array<SchemaMetadata | any[]>;
    id?: string;
    jit?: true;
  }
  export function NgModule(meta?: NgModuleMetadata): ClassDecorator;
  export interface InputOptions { alias?: string; required?: boolean; transform?: (value: any) => any; }
  export function Input(alias?: string | InputOptions): PropertyDecorator;
  export function Output(alias?: string): PropertyDecorator;
  export function HostBinding(hostPropertyName?: string): PropertyDecorator;
  export function HostListener(eventName: string, args?: string[]): MethodDecorator;
  export function ViewChild(selector: ProviderToken<unknown> | Function | string, opts?: { read?: any; static?: boolean }): PropertyDecorator;
  export function ViewChildren(selector: ProviderToken<unknown> | Function | string, opts?: { read?: any; emitDistinctChangesOnly?: boolean }): PropertyDecorator;
  export function ContentChild(selector: ProviderToken<unknown> | Function | string, opts?: { descendants?: boolean; read?: any; static?: boolean }): PropertyDecorator;
  export function ContentChildren(selector: ProviderToken<unknown> | Function | string, opts?: { descendants?: boolean; emitDistinctChangesOnly?: boolean; read?: any }): PropertyDecorator;
  export function Inject(token: any): ParameterDecorator;
  export function Optional(): ParameterDecorator;
  export function Self(): ParameterDecorator;
  export function SkipSelf(): ParameterDecorator;
  export function Host(): ParameterDecorator;
  export function Attribute(name: string): ParameterDecorator;

  export enum ChangeDetectionStrategy { OnPush = 0, Default = 1 }
  export enum ViewEncapsulation { Emulated = 0, None = 2, ShadowDom = 3 }

  /* ---------------------------------------------------------------- lifecycle */
  export class SimpleChange {
    constructor(previousValue: any, currentValue: any, firstChange: boolean);
    previousValue: any;
    currentValue: any;
    firstChange: boolean;
    isFirstChange(): boolean;
  }
  export interface SimpleChanges { [propName: string]: SimpleChange; }
  export interface OnInit { ngOnInit(): void; }
  export interface OnDestroy { ngOnDestroy(): void; }
  export interface OnChanges { ngOnChanges(changes: SimpleChanges): void; }
  export interface DoCheck { ngDoCheck(): void; }
  export interface AfterContentInit { ngAfterContentInit(): void; }
  export interface AfterContentChecked { ngAfterContentChecked(): void; }
  export interface AfterViewInit { ngAfterViewInit(): void; }
  export interface AfterViewChecked { ngAfterViewChecked(): void; }
  export interface PipeTransform { transform(value: any, ...args: any[]): any; }

  /* ---------------------------------------------------------------- DI */
  export enum InjectFlags { Default = 0, Host = 1, Self = 2, SkipSelf = 4, Optional = 8 }
  export interface InjectOptions { optional?: boolean; host?: boolean; self?: boolean; skipSelf?: boolean; }
  export class InjectionToken<T> {
    constructor(_desc: string, options?: { providedIn?: Type<any> | 'root' | 'platform' | 'any' | null; factory: () => T });
    protected _desc: string;
    toString(): string;
  }
  export abstract class Injector {
    static THROW_IF_NOT_FOUND: Object;
    static NULL: Injector;
    static create(options: { providers: StaticProvider[]; parent?: Injector; name?: string }): Injector;
    abstract get<T>(token: ProviderToken<T>, notFoundValue?: T, flags?: InjectFlags): T;
    /** @deprecated use the ProviderToken overload */
    abstract get(token: any, notFoundValue?: any): any;
  }
  export abstract class EnvironmentInjector implements Injector {
    abstract get<T>(token: ProviderToken<T>, notFoundValue?: T, flags?: InjectFlags): T;
    abstract get(token: any, notFoundValue?: any): any;
    abstract destroy(): void;
  }
  export function inject<T>(token: ProviderToken<T>): T;
  export function inject<T>(token: ProviderToken<T>, flags?: InjectFlags): T | null;
  export function inject<T>(token: ProviderToken<T>, options: InjectOptions & { optional?: false }): T;
  export function inject<T>(token: ProviderToken<T>, options: InjectOptions): T | null;
  export function runInInjectionContext<ReturnT>(injector: Injector, fn: () => ReturnT): ReturnT;
  export function forwardRef(forwardRefFn: () => any): Type<any>;
  export function resolveForwardRef<T>(type: T): T;
  export function importProvidersFrom(...sources: any[]): EnvironmentProviders;
  export function makeEnvironmentProviders(providers: Array<Provider | EnvironmentProviders>): EnvironmentProviders;
  export function provideZoneChangeDetection(options?: { eventCoalescing?: boolean; runCoalescing?: boolean }): EnvironmentProviders;
  export function enableProdMode(): void;
  export function isDevMode(): boolean;
  export const APP_INITIALIZER: InjectionToken<ReadonlyArray<() => Observable<unknown> | Promise<unknown> | void>>;
  export const ENVIRONMENT_INITIALIZER: InjectionToken<ReadonlyArray<() => void>>;
  export const PLATFORM_ID: InjectionToken<Object>;
  export const LOCALE_ID: InjectionToken<string>;
  export class ErrorHandler { handleError(error: any): void; }
  export abstract class DestroyRef { abstract onDestroy(callback: () => void): () => void; }

  /* ---------------------------------------------------------------- DOM / views */
  export class ElementRef<T = any> { constructor(nativeElement: T); nativeElement: T; }
  export abstract class ChangeDetectorRef {
    abstract markForCheck(): void;
    abstract detach(): void;
    abstract detectChanges(): void;
    abstract checkNoChanges(): void;
    abstract reattach(): void;
  }
  export abstract class ViewRef extends ChangeDetectorRef {
    abstract destroy(): void;
    abstract get destroyed(): boolean;
    abstract onDestroy(callback: Function): void;
  }
  export abstract class EmbeddedViewRef<C> extends ViewRef {
    abstract context: C;
    abstract get rootNodes(): any[];
  }
  export abstract class TemplateRef<C> {
    abstract readonly elementRef: ElementRef;
    abstract createEmbeddedView(context: C): EmbeddedViewRef<C>;
  }
  export abstract class ViewContainerRef {
    abstract get element(): ElementRef;
    abstract get injector(): Injector;
    abstract get length(): number;
    abstract get(index: number): ViewRef | null;
    abstract createEmbeddedView<C>(templateRef: TemplateRef<C>, context?: C, index?: number): EmbeddedViewRef<C>;
    abstract insert(viewRef: ViewRef, index?: number): ViewRef;
    abstract move(viewRef: ViewRef, currentIndex: number): ViewRef;
    abstract indexOf(viewRef: ViewRef): number;
    abstract remove(index?: number): void;
    abstract detach(index?: number): ViewRef | null;
    abstract clear(): void;
  }
  export abstract class Renderer2 {
    abstract createElement(name: string, namespace?: string | null): any;
    abstract createComment(value: string): any;
    abstract createText(value: string): any;
    abstract appendChild(parent: any, newChild: any): void;
    abstract insertBefore(parent: any, newChild: any, refChild: any): void;
    abstract removeChild(parent: any, oldChild: any, isHostElement?: boolean): void;
    abstract selectRootElement(selectorOrNode: any): any;
    abstract parentNode(node: any): any;
    abstract nextSibling(node: any): any;
    abstract setAttribute(el: any, name: string, value: string, namespace?: string | null): void;
    abstract removeAttribute(el: any, name: string, namespace?: string | null): void;
    abstract addClass(el: any, name: string): void;
    abstract removeClass(el: any, name: string): void;
    abstract setStyle(el: any, style: string, value: any, flags?: number): void;
    abstract removeStyle(el: any, style: string, flags?: number): void;
    abstract setProperty(el: any, name: string, value: any): void;
    abstract setValue(node: any, value: string): void;
    abstract listen(target: 'window' | 'document' | 'body' | any, eventName: string, callback: (event: any) => boolean | void): () => void;
  }
  export class QueryList<T> implements Iterable<T> {
    readonly dirty: boolean;
    readonly length: number;
    readonly first: T;
    readonly last: T;
    readonly changes: Observable<any>;
    get(index: number): T | undefined;
    map<U>(fn: (item: T, index: number, array: T[]) => U): U[];
    filter(fn: (item: T, index: number, array: T[]) => boolean): T[];
    find(fn: (item: T, index: number, array: T[]) => boolean): T | undefined;
    reduce<U>(fn: (prevValue: U, curValue: T, curIndex: number, array: T[]) => U, init: U): U;
    forEach(fn: (item: T, index: number, array: T[]) => void): void;
    some(fn: (value: T, index: number, array: T[]) => boolean): boolean;
    toArray(): T[];
    [Symbol.iterator](): Iterator<T>;
  }
  export class EventEmitter<T = any> extends Subject<T> {
    constructor(isAsync?: boolean);
    emit(value?: T): void;
    subscribe(next?: (value: T) => void, error?: (error: any) => void, complete?: () => void): Subscription;
    subscribe(observerOrNext?: any, error?: any, complete?: any): Subscription;
  }
  export class NgZone {
    constructor(options?: any);
    readonly onStable: EventEmitter<any>;
    readonly onMicrotaskEmpty: EventEmitter<any>;
    readonly onUnstable: EventEmitter<any>;
    readonly onError: EventEmitter<any>;
    readonly isStable: boolean;
    readonly hasPendingMacrotasks: boolean;
    readonly hasPendingMicrotasks: boolean;
    run<T>(fn: (...args: any[]) => T, applyThis?: any, applyArgs?: any[]): T;
    runGuarded<T>(fn: (...args: any[]) => T, applyThis?: any, applyArgs?: any[]): T;
    runOutsideAngular<T>(fn: (...args: any[]) => T): T;
    static isInAngularZone(): boolean;
    static assertInAngularZone(): void;
    static assertNotInAngularZone(): void;
  }
  export interface ComponentRef<C> { instance: C; location: ElementRef; destroy(): void; }
  export class ApplicationRef {
    readonly components: ComponentRef<any>[];
    readonly isStable: Observable<boolean>;
    readonly viewCount: number;
    readonly injector: Injector;
    tick(): void;
    attachView(viewRef: ViewRef): void;
    detachView(viewRef: ViewRef): void;
    destroy(): void;
    onDestroy(callback: () => void): void;
  }

  /* ---------------------------------------------------------------- signals */
  export interface Signal<T> { (): T; }
  export interface WritableSignal<T> extends Signal<T> {
    set(value: T): void;
    update(updateFn: (value: T) => T): void;
    mutate(mutatorFn: (value: T) => void): void;
    asReadonly(): Signal<T>;
  }
  export interface CreateSignalOptions<T> { equal?: (a: T, b: T) => boolean; }
  export interface CreateComputedOptions<T> { equal?: (a: T, b: T) => boolean; }
  export interface CreateEffectOptions { injector?: Injector; manualCleanup?: boolean; allowSignalWrites?: boolean; }
  export interface EffectRef { destroy(): void; }
  export type EffectCleanupFn = () => void;
  export type EffectCleanupRegisterFn = (cleanupFn: EffectCleanupFn) => void;
  export function signal<T>(initialValue: T, options?: CreateSignalOptions<T>): WritableSignal<T>;
  export function computed<T>(computation: () => T, options?: CreateComputedOptions<T>): Signal<T>;
  export function effect(effectFn: (onCleanup: EffectCleanupRegisterFn) => void, options?: CreateEffectOptions): EffectRef;
  export function untracked<T>(nonReactiveReadsFn: () => T): T;
  export function isSignal(value: unknown): value is Signal<unknown>;
}

declare module '@angular/core/rxjs-interop' {
  import { Observable, Subscribable, MonoTypeOperatorFunction } from 'rxjs';
  import { DestroyRef, Signal, Injector } from '@angular/core';
  export function takeUntilDestroyed<T>(destroyRef?: DestroyRef): MonoTypeOperatorFunction<T>;
  export function toSignal<T>(source: Observable<T> | Subscribable<T>): Signal<T | undefined>;
  export function toSignal<T, U extends T | null | undefined>(source: Observable<T> | Subscribable<T>, options: { initialValue: U; requireSync?: false; injector?: Injector; manualCleanup?: boolean }): Signal<T | U>;
  export function toSignal<T>(source: Observable<T> | Subscribable<T>, options: { requireSync: true; injector?: Injector; manualCleanup?: boolean }): Signal<T>;
  export function toObservable<T>(source: Signal<T>, options?: { injector?: Injector }): Observable<T>;
}

declare module '@angular/common' {
  import { Observable, Subscribable } from 'rxjs';
  import { InjectionToken, PipeTransform, TemplateRef, ViewContainerRef, NgIterable, Injector } from '@angular/core';

  export interface TrackByFunction<T> { <U extends T>(index: number, item: T & U): any; }
  export const DOCUMENT: InjectionToken<Document>;
  export const APP_BASE_HREF: InjectionToken<string>;
  export function isPlatformBrowser(platformId: Object): boolean;
  export function isPlatformServer(platformId: Object): boolean;
  export function formatDate(value: string | number | Date, format: string, locale: string, timezone?: string): string;
  export function formatNumber(value: number, locale: string, digitsInfo?: string): string;
  export function formatPercent(value: number, locale: string, digitsInfo?: string): string;
  export function formatCurrency(value: number, locale: string, currency: string, currencyCode?: string, digitsInfo?: string): string;
  export function registerLocaleData(data: any, localeId?: string | any, extraData?: any): void;

  export class NgIfContext<T = unknown> { $implicit: T; ngIf: T; }
  export class NgIf<T = unknown> {
    constructor(_viewContainer: ViewContainerRef, templateRef: TemplateRef<NgIfContext<T>>);
    ngIf: T;
    ngIfThen: TemplateRef<NgIfContext<T>> | null;
    ngIfElse: TemplateRef<NgIfContext<T>> | null;
  }
  export class NgForOfContext<T, U extends NgIterable<T> = NgIterable<T>> {
    constructor($implicit: T, ngForOf: U, index: number, count: number);
    $implicit: T;
    ngForOf: U;
    index: number;
    count: number;
    readonly first: boolean;
    readonly last: boolean;
    readonly even: boolean;
    readonly odd: boolean;
  }
  export class NgForOf<T, U extends NgIterable<T> = NgIterable<T>> {
    constructor(_viewContainer: ViewContainerRef, _template: TemplateRef<NgForOfContext<T, U>>);
    ngForOf: U | undefined | null;
    ngForTrackBy: TrackByFunction<T>;
    ngForTemplate: TemplateRef<NgForOfContext<T, U>>;
  }
  export { NgForOf as NgFor };
  export class NgSwitch { ngSwitch: any; }
  export class NgSwitchCase { ngSwitchCase: any; }
  export class NgSwitchDefault {}
  export class NgClass { ngClass: string | string[] | Set<string> | { [klass: string]: any } | null | undefined; }
  export class NgStyle { ngStyle: { [klass: string]: any } | null | undefined; }
  export class NgTemplateOutlet<C = unknown> {
    ngTemplateOutletContext: C | null;
    ngTemplateOutlet: TemplateRef<C> | null;
    ngTemplateOutletInjector: Injector | null;
  }
  export class NgOptimizedImage {
    ngSrc: string;
    ngSrcset: string;
    width: number | undefined;
    height: number | undefined;
    loading?: 'lazy' | 'eager' | 'auto';
    priority: boolean;
    fill: boolean;
    sizes?: string;
    placeholder?: boolean | string;
  }
  export class CommonModule {}

  export class AsyncPipe implements PipeTransform {
    transform<T>(obj: Observable<T> | Subscribable<T> | Promise<T>): T | null;
    transform<T>(obj: null | undefined): null;
    transform<T>(obj: Observable<T> | Subscribable<T> | Promise<T> | null | undefined): T | null;
  }
  export class DatePipe implements PipeTransform {
    transform(value: Date | string | number, format?: string, timezone?: string, locale?: string): string | null;
    transform(value: null | undefined, format?: string, timezone?: string, locale?: string): null;
    transform(value: Date | string | number | null | undefined, format?: string, timezone?: string, locale?: string): string | null;
  }
  export class CurrencyPipe implements PipeTransform {
    transform(value: number | string, currencyCode?: string, display?: 'code' | 'symbol' | 'symbol-narrow' | string | boolean, digitsInfo?: string, locale?: string): string | null;
    transform(value: null | undefined, currencyCode?: string, display?: 'code' | 'symbol' | 'symbol-narrow' | string | boolean, digitsInfo?: string, locale?: string): null;
    transform(value: number | string | null | undefined, currencyCode?: string, display?: 'code' | 'symbol' | 'symbol-narrow' | string | boolean, digitsInfo?: string, locale?: string): string | null;
  }
  export class DecimalPipe implements PipeTransform {
    transform(value: number | string, digitsInfo?: string, locale?: string): string | null;
    transform(value: null | undefined, digitsInfo?: string, locale?: string): null;
    transform(value: number | string | null | undefined, digitsInfo?: string, locale?: string): string | null;
  }
  export class PercentPipe implements PipeTransform {
    transform(value: number | string, digitsInfo?: string, locale?: string): string | null;
    transform(value: null | undefined, digitsInfo?: string, locale?: string): null;
    transform(value: number | string | null | undefined, digitsInfo?: string, locale?: string): string | null;
  }
  export class UpperCasePipe implements PipeTransform {
    transform(value: string): string;
    transform(value: null | undefined): null;
    transform(value: string | null | undefined): string | null;
  }
  export class LowerCasePipe implements PipeTransform {
    transform(value: string): string;
    transform(value: null | undefined): null;
    transform(value: string | null | undefined): string | null;
  }
  export class TitleCasePipe implements PipeTransform {
    transform(value: string): string;
    transform(value: null | undefined): null;
    transform(value: string | null | undefined): string | null;
  }
  export class JsonPipe implements PipeTransform { transform(value: any): string; }
  export class SlicePipe implements PipeTransform {
    transform<T>(value: ReadonlyArray<T>, start: number, end?: number): Array<T>;
    transform(value: null | undefined, start: number, end?: number): null;
    transform<T>(value: ReadonlyArray<T> | null | undefined, start: number, end?: number): Array<T> | null;
    transform(value: string, start: number, end?: number): string;
    transform(value: string | null | undefined, start: number, end?: number): string | null;
  }
  export interface KeyValue<K, V> { key: K; value: V; }
  export class KeyValuePipe implements PipeTransform {
    transform<K, V>(input: ReadonlyMap<K, V>, compareFn?: (a: KeyValue<K, V>, b: KeyValue<K, V>) => number): Array<KeyValue<K, V>>;
    transform<K extends number, V>(input: Record<K, V>, compareFn?: (a: KeyValue<string, V>, b: KeyValue<string, V>) => number): Array<KeyValue<string, V>>;
    transform<K extends string, V>(input: Record<K, V> | ReadonlyMap<K, V>, compareFn?: (a: KeyValue<K, V>, b: KeyValue<K, V>) => number): Array<KeyValue<K, V>>;
    transform(input: null | undefined, compareFn?: (a: KeyValue<unknown, unknown>, b: KeyValue<unknown, unknown>) => number): null;
  }
  export class I18nPluralPipe implements PipeTransform { transform(value: number | null | undefined, pluralMap: { [count: string]: string }, locale?: string): string; }
  export class I18nSelectPipe implements PipeTransform { transform(value: string | null | undefined, mapping: { [key: string]: string }): string; }
}

declare module '@angular/common/http' {
  import { Observable } from 'rxjs';
  import { InjectionToken, EnvironmentProviders, Type } from '@angular/core';

  export type HttpObserve = 'body' | 'events' | 'response';
  export type HttpHeaderInit = string | { [name: string]: string | number | (string | number)[] };
  export class HttpHeaders {
    constructor(headers?: string | { [name: string]: string | string[] });
    has(name: string): boolean;
    get(name: string): string | null;
    keys(): string[];
    getAll(name: string): string[] | null;
    append(name: string, value: string | string[]): HttpHeaders;
    set(name: string, value: string | string[]): HttpHeaders;
    delete(name: string, value?: string | string[]): HttpHeaders;
  }
  export class HttpParams {
    constructor(options?: { fromString?: string; fromObject?: { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> } });
    has(param: string): boolean;
    get(param: string): string | null;
    getAll(param: string): string[] | null;
    keys(): string[];
    append(param: string, value: string | number | boolean): HttpParams;
    appendAll(params: { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> }): HttpParams;
    set(param: string, value: string | number | boolean): HttpParams;
    delete(param: string, value?: string | number | boolean): HttpParams;
    toString(): string;
  }
  export class HttpContextToken<T> { constructor(defaultValue: () => T); readonly defaultValue: () => T; }
  export class HttpContext {
    set<T>(token: HttpContextToken<T>, value: T): HttpContext;
    get<T>(token: HttpContextToken<T>): T;
    delete(token: HttpContextToken<unknown>): HttpContext;
    has(token: HttpContextToken<unknown>): boolean;
    keys(): IterableIterator<HttpContextToken<unknown>>;
  }
  export enum HttpEventType { Sent = 0, UploadProgress = 1, ResponseHeader = 2, DownloadProgress = 3, Response = 4, User = 5 }
  export enum HttpStatusCode {
    Continue = 100, Ok = 200, Created = 201, Accepted = 202, NoContent = 204, MovedPermanently = 301, Found = 302, NotModified = 304,
    BadRequest = 400, Unauthorized = 401, Forbidden = 403, NotFound = 404, MethodNotAllowed = 405, Conflict = 409, UnprocessableEntity = 422, TooManyRequests = 429,
    InternalServerError = 500, BadGateway = 502, ServiceUnavailable = 503
  }
  export interface HttpSentEvent { type: HttpEventType.Sent; }
  export interface HttpProgressEvent { type: HttpEventType.DownloadProgress | HttpEventType.UploadProgress; loaded: number; total?: number; }
  export interface HttpUserEvent<T> { type: HttpEventType.User; }
  export type HttpEvent<T> = HttpSentEvent | HttpHeaderResponse | HttpResponse<T> | HttpProgressEvent | HttpUserEvent<T>;
  export interface ResponseInit { headers?: HttpHeaders; status?: number; statusText?: string; url?: string; }
  export abstract class HttpResponseBase {
    constructor(init: ResponseInit, defaultStatus?: number, defaultStatusText?: string);
    readonly headers: HttpHeaders;
    readonly status: number;
    readonly statusText: string;
    readonly url: string | null;
    readonly ok: boolean;
    readonly type: HttpEventType.Response | HttpEventType.ResponseHeader;
  }
  export class HttpHeaderResponse extends HttpResponseBase {
    constructor(init?: ResponseInit);
    readonly type: HttpEventType.ResponseHeader;
    clone(update?: { headers?: HttpHeaders; status?: number; statusText?: string; url?: string }): HttpHeaderResponse;
  }
  export class HttpResponse<T> extends HttpResponseBase {
    constructor(init?: { body?: T | null; headers?: HttpHeaders; status?: number; statusText?: string; url?: string });
    readonly body: T | null;
    readonly type: HttpEventType.Response;
    clone(): HttpResponse<T>;
    clone(update: { headers?: HttpHeaders; status?: number; statusText?: string; url?: string }): HttpResponse<T>;
    clone<V>(update: { body?: V | null; headers?: HttpHeaders; status?: number; statusText?: string; url?: string }): HttpResponse<V>;
  }
  export class HttpErrorResponse extends HttpResponseBase implements Error {
    constructor(init: { error?: any; headers?: HttpHeaders; status?: number; statusText?: string; url?: string });
    readonly name: 'HttpErrorResponse';
    readonly message: string;
    readonly error: any | null;
    readonly ok: false;
  }
  export class HttpRequest<T> {
    constructor(method: 'DELETE' | 'GET' | 'HEAD' | 'JSONP' | 'OPTIONS', url: string, init?: { headers?: HttpHeaders; context?: HttpContext; reportProgress?: boolean; params?: HttpParams; responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'; withCredentials?: boolean });
    constructor(method: 'POST' | 'PUT' | 'PATCH', url: string, body: T | null, init?: { headers?: HttpHeaders; context?: HttpContext; reportProgress?: boolean; params?: HttpParams; responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'; withCredentials?: boolean });
    constructor(method: string, url: string, body: T | null, init?: { headers?: HttpHeaders; context?: HttpContext; reportProgress?: boolean; params?: HttpParams; responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'; withCredentials?: boolean });
    readonly body: T | null;
    readonly headers: HttpHeaders;
    readonly context: HttpContext;
    readonly reportProgress: boolean;
    readonly withCredentials: boolean;
    readonly responseType: 'arraybuffer' | 'blob' | 'json' | 'text';
    readonly method: string;
    readonly params: HttpParams;
    readonly urlWithParams: string;
    readonly url: string;
    serializeBody(): ArrayBuffer | Blob | FormData | string | null;
    detectContentTypeHeader(): string | null;
    clone(): HttpRequest<T>;
    clone(update: { headers?: HttpHeaders; context?: HttpContext; reportProgress?: boolean; params?: HttpParams; responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'; withCredentials?: boolean; body?: T | null; method?: string; url?: string; setHeaders?: { [name: string]: string | string[] }; setParams?: { [param: string]: string } }): HttpRequest<T>;
    clone<V>(update: { headers?: HttpHeaders; context?: HttpContext; reportProgress?: boolean; params?: HttpParams; responseType?: 'arraybuffer' | 'blob' | 'json' | 'text'; withCredentials?: boolean; body?: V | null; method?: string; url?: string; setHeaders?: { [name: string]: string | string[] }; setParams?: { [param: string]: string } }): HttpRequest<V>;
  }
  export abstract class HttpHandler { abstract handle(req: HttpRequest<any>): Observable<HttpEvent<any>>; }
  export abstract class HttpBackend implements HttpHandler { abstract handle(req: HttpRequest<any>): Observable<HttpEvent<any>>; }
  export interface HttpInterceptor { intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>>; }
  export type HttpHandlerFn = (req: HttpRequest<unknown>) => Observable<HttpEvent<unknown>>;
  export type HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => Observable<HttpEvent<unknown>>;
  export const HTTP_INTERCEPTORS: InjectionToken<HttpInterceptor[]>;
  export interface HttpFeature<K> { ɵkind: K; ɵproviders: any[]; }
  export function provideHttpClient(...features: HttpFeature<any>[]): EnvironmentProviders;
  export function withInterceptors(interceptorFns: HttpInterceptorFn[]): HttpFeature<'interceptors'>;
  export function withInterceptorsFromDi(): HttpFeature<'legacy'>;
  export function withFetch(): HttpFeature<'fetch'>;
  export function withJsonpSupport(): HttpFeature<'jsonp'>;
  export function withXsrfConfiguration(options: { cookieName?: string; headerName?: string }): HttpFeature<'xsrf'>;
  export function withNoXsrfProtection(): HttpFeature<'noxsrf'>;
  export function withRequestsMadeViaParent(): HttpFeature<'parent'>;
  export class HttpClientModule {}
  export class HttpClientJsonpModule {}
  export class HttpClientXsrfModule { static disable(): any; static withOptions(options?: { cookieName?: string; headerName?: string }): any; }

  type HttpOptionParams = HttpParams | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };
  type HttpOptionHeaders = HttpHeaders | { [header: string]: string | string[] };
  interface HttpOptionsBase { headers?: HttpOptionHeaders; context?: HttpContext; params?: HttpOptionParams; reportProgress?: boolean; withCredentials?: boolean; }

  export class HttpClient {
    constructor(handler: HttpHandler);
    request<R>(req: HttpRequest<any>): Observable<HttpEvent<R>>;
    request(method: string, url: string, options?: HttpOptionsBase & { body?: any; observe?: 'body'; responseType?: 'json' }): Observable<any>;
    request<R>(method: string, url: string, options?: HttpOptionsBase & { body?: any; observe?: 'body'; responseType?: 'json' }): Observable<R>;
    request(method: string, url: string, options: HttpOptionsBase & { body?: any; observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<any>>;
    request(method: string, url: string, options: HttpOptionsBase & { body?: any; observe?: 'body'; responseType: 'text' }): Observable<string>;
    request(method: string, url: string, options: HttpOptionsBase & { body?: any; observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<any>>;
    get<T = any>(url: string, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    get<T = any>(url: string, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    get(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    get(url: string, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    get<T = any>(url: string, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    get(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    delete<T = any>(url: string, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    delete<T = any>(url: string, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    delete(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    delete(url: string, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    delete<T = any>(url: string, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    delete(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    head<T = any>(url: string, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    head<T = any>(url: string, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    head(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    head(url: string, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    head<T = any>(url: string, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    head(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    options<T = any>(url: string, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    options<T = any>(url: string, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    options(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    options(url: string, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    options<T = any>(url: string, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    options(url: string, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    post<T = any>(url: string, body: any | null, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    post<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    post(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    post(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    post<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    post(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    put<T = any>(url: string, body: any | null, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    put<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    put(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    put(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    put<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    put(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
    patch<T = any>(url: string, body: any | null, options?: HttpOptionsBase & { observe?: 'body'; responseType?: 'json' }): Observable<T>;
    patch<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType?: 'json' }): Observable<HttpResponse<T>>;
    patch(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'text' }): Observable<string>;
    patch(url: string, body: any | null, options: HttpOptionsBase & { observe: 'response'; responseType: 'text' }): Observable<HttpResponse<string>>;
    patch<T = any>(url: string, body: any | null, options: HttpOptionsBase & { observe: 'events'; responseType?: 'json' }): Observable<HttpEvent<T>>;
    patch(url: string, body: any | null, options: HttpOptionsBase & { observe?: 'body'; responseType: 'blob' }): Observable<Blob>;
  }
}

declare module '@angular/forms' {
  import { Observable } from 'rxjs';
  import { InjectionToken, EventEmitter, ElementRef, Type } from '@angular/core';

  export type FormControlStatus = 'VALID' | 'INVALID' | 'PENDING' | 'DISABLED';
  export type ValidationErrors = { [key: string]: any };
  export interface ValidatorFn { (control: AbstractControl): ValidationErrors | null; }
  export interface AsyncValidatorFn { (control: AbstractControl): Promise<ValidationErrors | null> | Observable<ValidationErrors | null>; }
  export interface Validator { validate(control: AbstractControl): ValidationErrors | null; registerOnValidatorChange?(fn: () => void): void; }
  export interface AsyncValidator { validate(control: AbstractControl): Promise<ValidationErrors | null> | Observable<ValidationErrors | null>; }
  export interface AbstractControlOptions { validators?: ValidatorFn | ValidatorFn[] | null; asyncValidators?: AsyncValidatorFn | AsyncValidatorFn[] | null; updateOn?: 'change' | 'blur' | 'submit'; }
  export interface ControlValueAccessor {
    writeValue(obj: any): void;
    registerOnChange(fn: any): void;
    registerOnTouched(fn: any): void;
    setDisabledState?(isDisabled: boolean): void;
  }
  export const NG_VALUE_ACCESSOR: InjectionToken<ReadonlyArray<ControlValueAccessor>>;
  export const NG_VALIDATORS: InjectionToken<ReadonlyArray<Function | Validator>>;
  export const NG_ASYNC_VALIDATORS: InjectionToken<ReadonlyArray<Function | AsyncValidator>>;

  type IsAny<T, Y, N> = 0 extends 1 & T ? Y : N;
  export type ɵTypedOrUntyped<T, Typed, Untyped> = IsAny<T, Untyped, Typed>;
  export type ɵValue<T> = T extends AbstractControl<any, any> ? T['value'] : never;
  export type ɵRawValue<T> = T extends AbstractControl<any, any> ? (T['setValue'] extends (v: infer R) => void ? R : never) : never;
  export type ɵFormGroupValue<T> = IsAny<T, { [key: string]: any }, Partial<{ [K in keyof T]: ɵValue<T[K]> }>>;
  export type ɵFormGroupRawValue<T> = IsAny<T, { [key: string]: any }, { [K in keyof T]: ɵRawValue<T[K]> }>;

  export abstract class AbstractControl<TValue = any, TRawValue = TValue> {
    constructor(validators: ValidatorFn | ValidatorFn[] | null, asyncValidators: AsyncValidatorFn | AsyncValidatorFn[] | null);
    readonly value: TValue;
    validator: ValidatorFn | null;
    asyncValidator: AsyncValidatorFn | null;
    readonly parent: FormGroup | FormArray | null;
    readonly status: FormControlStatus;
    readonly valid: boolean;
    readonly invalid: boolean;
    readonly pending: boolean;
    readonly disabled: boolean;
    readonly enabled: boolean;
    readonly errors: ValidationErrors | null;
    readonly pristine: boolean;
    readonly dirty: boolean;
    readonly touched: boolean;
    readonly untouched: boolean;
    readonly valueChanges: Observable<TValue>;
    readonly statusChanges: Observable<FormControlStatus>;
    readonly updateOn: 'change' | 'blur' | 'submit';
    readonly root: AbstractControl;
    setValidators(validators: ValidatorFn | ValidatorFn[] | null): void;
    setAsyncValidators(validators: AsyncValidatorFn | AsyncValidatorFn[] | null): void;
    addValidators(validators: ValidatorFn | ValidatorFn[]): void;
    addAsyncValidators(validators: AsyncValidatorFn | AsyncValidatorFn[]): void;
    removeValidators(validators: ValidatorFn | ValidatorFn[]): void;
    hasValidator(validator: ValidatorFn): boolean;
    clearValidators(): void;
    clearAsyncValidators(): void;
    markAsTouched(opts?: { onlySelf?: boolean }): void;
    markAllAsTouched(): void;
    markAsUntouched(opts?: { onlySelf?: boolean }): void;
    markAsDirty(opts?: { onlySelf?: boolean }): void;
    markAsPristine(opts?: { onlySelf?: boolean }): void;
    markAsPending(opts?: { onlySelf?: boolean; emitEvent?: boolean }): void;
    disable(opts?: { onlySelf?: boolean; emitEvent?: boolean }): void;
    enable(opts?: { onlySelf?: boolean; emitEvent?: boolean }): void;
    abstract setValue(value: TRawValue, options?: Object): void;
    abstract patchValue(value: TValue, options?: Object): void;
    abstract reset(value?: TValue, options?: Object): void;
    getRawValue(): any;
    updateValueAndValidity(opts?: { onlySelf?: boolean; emitEvent?: boolean }): void;
    setErrors(errors: ValidationErrors | null, opts?: { emitEvent?: boolean }): void;
    get(path: Array<string | number> | string): AbstractControl | null;
    getError(errorCode: string, path?: Array<string | number> | string): any;
    hasError(errorCode: string, path?: Array<string | number> | string): boolean;
    setParent(parent: FormGroup | FormArray | null): void;
  }

  export interface FormControlState<T> { value: T; disabled: boolean; }
  export interface FormControlOptions extends AbstractControlOptions { nonNullable?: boolean; }
  interface FormSetOptions { onlySelf?: boolean; emitEvent?: boolean; }
  export interface FormControl<TValue = any> extends AbstractControl<TValue> {
    readonly defaultValue: TValue;
    setValue(value: TValue, options?: { onlySelf?: boolean; emitEvent?: boolean; emitModelToViewChange?: boolean; emitViewToModelChange?: boolean }): void;
    patchValue(value: TValue, options?: { onlySelf?: boolean; emitEvent?: boolean; emitModelToViewChange?: boolean; emitViewToModelChange?: boolean }): void;
    reset(formState?: TValue | FormControlState<TValue>, options?: FormSetOptions): void;
    getRawValue(): TValue;
    registerOnChange(fn: Function): void;
    registerOnDisabledChange(fn: (isDisabled: boolean) => void): void;
  }
  export interface FormControlCtor {
    new (): FormControl<any>;
    new <T = any>(value: FormControlState<T> | T, opts: FormControlOptions & { nonNullable: true }): FormControl<T>;
    new <T = any>(value: FormControlState<T> | T, validatorOrOpts?: ValidatorFn | ValidatorFn[] | FormControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null): FormControl<T | null>;
    prototype: FormControl<any>;
  }
  export const FormControl: FormControlCtor;
  export type UntypedFormControl = FormControl<any>;
  export const UntypedFormControl: FormControlCtor;

  export class FormGroup<TControl extends { [K in keyof TControl]: AbstractControl<any> } = any> extends AbstractControl<ɵFormGroupValue<TControl>, ɵFormGroupRawValue<TControl>> {
    constructor(controls: TControl, validatorOrOpts?: ValidatorFn | ValidatorFn[] | AbstractControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null);
    controls: ɵTypedOrUntyped<TControl, TControl, { [key: string]: AbstractControl<any> }>;
    registerControl<K extends string & keyof TControl>(name: K, control: TControl[K]): TControl[K];
    registerControl(name: string, control: AbstractControl<any>): AbstractControl<any>;
    addControl<K extends string & keyof TControl>(name: K, control: Required<TControl>[K], options?: { emitEvent?: boolean }): void;
    addControl(name: string, control: AbstractControl<any>, options?: { emitEvent?: boolean }): void;
    removeControl<S extends string>(name: S extends keyof TControl ? S : never, options?: { emitEvent?: boolean }): void;
    removeControl(name: string, options?: { emitEvent?: boolean }): void;
    setControl<K extends string & keyof TControl>(name: K, control: TControl[K], options?: { emitEvent?: boolean }): void;
    setControl(name: string, control: AbstractControl<any>, options?: { emitEvent?: boolean }): void;
    contains<K extends string & keyof TControl>(controlName: K): boolean;
    contains(controlName: string): boolean;
    setValue(value: ɵFormGroupRawValue<TControl>, options?: FormSetOptions): void;
    patchValue(value: ɵFormGroupValue<TControl>, options?: FormSetOptions): void;
    reset(value?: ɵTypedOrUntyped<TControl, ɵFormGroupValue<TControl>, any>, options?: FormSetOptions): void;
    getRawValue(): ɵTypedOrUntyped<TControl, ɵFormGroupRawValue<TControl>, any>;
  }
  export type UntypedFormGroup = FormGroup<any>;
  export const UntypedFormGroup: typeof FormGroup;
  export type FormRecord<TControl extends AbstractControl<any> = AbstractControl<any>> = FormGroup<{ [key: string]: TControl }>;
  export const FormRecord: typeof FormGroup;

  export class FormArray<TControl extends AbstractControl<any> = any> extends AbstractControl<ɵTypedOrUntyped<TControl, Array<ɵValue<TControl>>, any>, ɵTypedOrUntyped<TControl, Array<ɵRawValue<TControl>>, any>> {
    constructor(controls: TControl[], validatorOrOpts?: ValidatorFn | ValidatorFn[] | AbstractControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null);
    controls: ɵTypedOrUntyped<TControl, Array<TControl>, Array<AbstractControl<any>>>;
    at(index: number): ɵTypedOrUntyped<TControl, TControl, AbstractControl<any>>;
    push(control: TControl, options?: { emitEvent?: boolean }): void;
    insert(index: number, control: TControl, options?: { emitEvent?: boolean }): void;
    removeAt(index: number, options?: { emitEvent?: boolean }): void;
    setControl(index: number, control: TControl, options?: { emitEvent?: boolean }): void;
    readonly length: number;
    setValue(value: ɵTypedOrUntyped<TControl, Array<ɵRawValue<TControl>>, any>, options?: FormSetOptions): void;
    patchValue(value: ɵTypedOrUntyped<TControl, Array<ɵValue<TControl>>, any>, options?: FormSetOptions): void;
    reset(value?: ɵTypedOrUntyped<TControl, Array<ɵValue<TControl>>, any>, options?: FormSetOptions): void;
    getRawValue(): ɵTypedOrUntyped<TControl, Array<ɵRawValue<TControl>>, any>;
    clear(options?: { emitEvent?: boolean }): void;
  }
  export type UntypedFormArray = FormArray<any>;
  export const UntypedFormArray: typeof FormArray;

  type ValidatorConfig = ValidatorFn | AsyncValidatorFn | ValidatorFn[] | AsyncValidatorFn[];
  type PermissiveControlConfig<T> = Array<T | FormControlState<T> | ValidatorConfig>;
  export type ɵElement<T, N extends null> =
    [T] extends [FormControl<infer U>] ? FormControl<U> :
    [T] extends [FormControl<infer U> | undefined] ? FormControl<U> :
    [T] extends [FormGroup<infer U>] ? FormGroup<U> :
    [T] extends [FormGroup<infer U> | undefined] ? FormGroup<U> :
    [T] extends [FormArray<infer U>] ? FormArray<U> :
    [T] extends [FormArray<infer U> | undefined] ? FormArray<U> :
    [T] extends [AbstractControl<infer U>] ? AbstractControl<U> :
    [T] extends [AbstractControl<infer U> | undefined] ? AbstractControl<U> :
    [T] extends [FormControlState<infer U>] ? FormControl<U | N> :
    [T] extends [PermissiveControlConfig<infer U>] ? FormControl<Exclude<U, ValidatorConfig | AbstractControlOptions> | N> :
    FormControl<T | N>;

  export class FormBuilder {
    group<T extends {}>(controls: T, options?: AbstractControlOptions | null): FormGroup<{ [K in keyof T]: ɵElement<T[K], null> }>;
    group<T extends {}>(controls: T, options: { [key: string]: any }): FormGroup;
    record<T>(controls: { [key: string]: T }, options?: AbstractControlOptions | null): FormRecord<ɵElement<T, null>>;
    control<T>(formState: T | FormControlState<T>, validatorOrOpts?: ValidatorFn | ValidatorFn[] | FormControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null): FormControl<T | null>;
    array<T>(controls: Array<T>, validatorOrOpts?: ValidatorFn | ValidatorFn[] | AbstractControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null): FormArray<ɵElement<T, null>>;
    readonly nonNullable: NonNullableFormBuilder;
  }
  export interface NonNullableFormBuilder {
    group<T extends {}>(controls: T, options?: AbstractControlOptions | null): FormGroup<{ [K in keyof T]: ɵElement<T[K], never> }>;
    control<T>(formState: T | FormControlState<T>, validatorOrOpts?: ValidatorFn | ValidatorFn[] | FormControlOptions, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[]): FormControl<T>;
    array<T>(controls: Array<T>, validatorOrOpts?: ValidatorFn | ValidatorFn[] | AbstractControlOptions | null, asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[] | null): FormArray<ɵElement<T, never>>;
  }
  export type UntypedFormBuilder = FormBuilder;
  export const UntypedFormBuilder: typeof FormBuilder;

  export class Validators {
    static min(min: number): ValidatorFn;
    static max(max: number): ValidatorFn;
    static required(control: AbstractControl): ValidationErrors | null;
    static requiredTrue(control: AbstractControl): ValidationErrors | null;
    static email(control: AbstractControl): ValidationErrors | null;
    static minLength(minLength: number): ValidatorFn;
    static maxLength(maxLength: number): ValidatorFn;
    static pattern(pattern: string | RegExp): ValidatorFn;
    static nullValidator(control: AbstractControl): ValidationErrors | null;
    static compose(validators: null): null;
    static compose(validators: (ValidatorFn | null | undefined)[]): ValidatorFn | null;
    static composeAsync(validators: (AsyncValidatorFn | null)[]): AsyncValidatorFn | null;
  }

  export abstract class AbstractControlDirective {
    abstract get control(): AbstractControl | null;
    get value(): any;
    get valid(): boolean | null;
    get invalid(): boolean | null;
    get pending(): boolean | null;
    get disabled(): boolean | null;
    get enabled(): boolean | null;
    get errors(): ValidationErrors | null;
    get pristine(): boolean | null;
    get dirty(): boolean | null;
    get touched(): boolean | null;
    get status(): string | null;
    get untouched(): boolean | null;
    get statusChanges(): Observable<any> | null;
    get valueChanges(): Observable<any> | null;
    get path(): string[] | null;
    reset(value?: any): void;
    hasError(errorCode: string, path?: Array<string | number> | string): boolean;
    getError(errorCode: string, path?: Array<string | number> | string): any;
  }
  export abstract class ControlContainer extends AbstractControlDirective {
    name: string | number | null;
    get formDirective(): any;
    get path(): string[] | null;
  }
  export abstract class NgControl extends AbstractControlDirective {
    name: string | number | null;
    valueAccessor: ControlValueAccessor | null;
    abstract viewToModelUpdate(newValue: any): void;
  }
  export class NgModel extends NgControl {
    readonly control: FormControl;
    viewModel: any;
    name: string;
    isDisabled: boolean;
    model: any;
    options: { name?: string; standalone?: boolean; updateOn?: 'change' | 'blur' | 'submit' };
    update: EventEmitter<any>;
    viewToModelUpdate(newValue: any): void;
  }
  export class NgModelGroup extends ControlContainer { name: string; get control(): FormGroup; }
  export class NgForm extends ControlContainer {
    submitted: boolean;
    readonly form: FormGroup;
    ngSubmit: EventEmitter<any>;
    get control(): FormGroup;
    get controls(): { [key: string]: AbstractControl };
    onSubmit($event: Event): boolean;
    onReset(): void;
    resetForm(value?: any): void;
    setValue(value: { [key: string]: any }): void;
  }
  export class FormControlDirective extends NgControl {
    form: FormControl;
    model: any;
    update: EventEmitter<any>;
    get control(): FormControl;
    viewToModelUpdate(newValue: any): void;
  }
  export class FormGroupDirective extends ControlContainer {
    submitted: boolean;
    form: FormGroup;
    directives: FormControlName[];
    ngSubmit: EventEmitter<any>;
    get control(): FormGroup;
    onSubmit($event: Event | null): boolean;
    onReset(): void;
    resetForm(value?: any): void;
  }
  export class FormControlName extends NgControl {
    name: string | number | null;
    readonly control: FormControl;
    update: EventEmitter<any>;
    viewToModelUpdate(newValue: any): void;
  }
  export class FormGroupName extends ControlContainer { name: string | number | null; get control(): FormGroup; }
  export class FormArrayName extends ControlContainer { name: string | number | null; get control(): FormArray; }
  export class NgControlStatus {}
  export class NgControlStatusGroup {}
  export class DefaultValueAccessor implements ControlValueAccessor { writeValue(value: any): void; registerOnChange(fn: (_: any) => void): void; registerOnTouched(fn: () => void): void; setDisabledState(isDisabled: boolean): void; }
  export class CheckboxControlValueAccessor implements ControlValueAccessor { writeValue(value: any): void; registerOnChange(fn: (_: any) => void): void; registerOnTouched(fn: () => void): void; setDisabledState(isDisabled: boolean): void; }
  export class SelectControlValueAccessor implements ControlValueAccessor { compareWith: (o1: any, o2: any) => boolean; writeValue(value: any): void; registerOnChange(fn: (value: any) => any): void; registerOnTouched(fn: () => any): void; setDisabledState(isDisabled: boolean): void; }
  export class NumberValueAccessor implements ControlValueAccessor { writeValue(value: number): void; registerOnChange(fn: (_: number | null) => void): void; registerOnTouched(fn: () => void): void; setDisabledState(isDisabled: boolean): void; }
  export class RangeValueAccessor implements ControlValueAccessor { writeValue(value: any): void; registerOnChange(fn: (_: number | null) => void): void; registerOnTouched(fn: () => void): void; setDisabledState(isDisabled: boolean): void; }
  export class RadioControlValueAccessor implements ControlValueAccessor { name: string; value: any; writeValue(value: any): void; registerOnChange(fn: (_: any) => {}): void; registerOnTouched(fn: () => {}): void; setDisabledState(isDisabled: boolean): void; }
  export class NgSelectOption { ngValue: any; value: any; }
  export class RequiredValidator implements Validator { required: boolean | string; validate(control: AbstractControl): ValidationErrors | null; }
  export class CheckboxRequiredValidator extends RequiredValidator {}
  export class MinLengthValidator implements Validator { minlength: string | number | null; validate(control: AbstractControl): ValidationErrors | null; }
  export class MaxLengthValidator implements Validator { maxlength: string | number | null; validate(control: AbstractControl): ValidationErrors | null; }
  export class PatternValidator implements Validator { pattern: string | RegExp; validate(control: AbstractControl): ValidationErrors | null; }
  export class EmailValidator implements Validator { email: boolean | string; validate(control: AbstractControl): ValidationErrors | null; }
  export class MinValidator implements Validator { min: string | number | null; validate(control: AbstractControl): ValidationErrors | null; }
  export class MaxValidator implements Validator { max: string | number | null; validate(control: AbstractControl): ValidationErrors | null; }
  export class FormsModule {}
  export class ReactiveFormsModule {}
}

declare module '@angular/platform-browser' {
  import { ApplicationRef, ApplicationConfig, Type } from '@angular/core';

  export { ApplicationConfig };
  export function bootstrapApplication(rootComponent: Type<unknown>, options?: ApplicationConfig): Promise<ApplicationRef>;
  export class BrowserModule { static withServerTransition(params: { appId: string }): typeof BrowserModule; }
  export class Title { getTitle(): string; setTitle(newTitle: string): void; }
  export type MetaDefinition = { charset?: string; content?: string; httpEquiv?: string; id?: string; itemprop?: string; name?: string; property?: string; scheme?: string; url?: string } & { [prop: string]: string };
  export class Meta {
    addTag(tag: MetaDefinition, forceCreation?: boolean): HTMLMetaElement | null;
    addTags(tags: MetaDefinition[], forceCreation?: boolean): HTMLMetaElement[];
    getTag(attrSelector: string): HTMLMetaElement | null;
    getTags(attrSelector: string): HTMLMetaElement[];
    updateTag(tag: MetaDefinition, selector?: string): HTMLMetaElement | null;
    removeTag(attrSelector: string): void;
    removeTagElement(meta: HTMLMetaElement): void;
  }
  export interface SafeValue {}
  export interface SafeHtml extends SafeValue {}
  export interface SafeStyle extends SafeValue {}
  export interface SafeScript extends SafeValue {}
  export interface SafeUrl extends SafeValue {}
  export interface SafeResourceUrl extends SafeValue {}
  export abstract class DomSanitizer {
    abstract sanitize(context: number, value: SafeValue | string | null): string | null;
    abstract bypassSecurityTrustHtml(value: string): SafeHtml;
    abstract bypassSecurityTrustStyle(value: string): SafeStyle;
    abstract bypassSecurityTrustScript(value: string): SafeScript;
    abstract bypassSecurityTrustUrl(value: string): SafeUrl;
    abstract bypassSecurityTrustResourceUrl(value: string): SafeResourceUrl;
  }
}

declare module '@angular/platform-browser-dynamic' {
  import { Type, Injector, StaticProvider } from '@angular/core';
  export interface NgModuleRef<T> { readonly injector: Injector; readonly instance: T; destroy(): void; onDestroy(callback: () => void): void; }
  export abstract class PlatformRef {
    abstract bootstrapModule<M>(moduleType: Type<M>, compilerOptions?: any): Promise<NgModuleRef<M>>;
    abstract destroy(): void;
    abstract get injector(): Injector;
  }
  export function platformBrowserDynamic(extraProviders?: StaticProvider[]): PlatformRef;
}

declare module '@angular/platform-browser/animations' {
  import { EnvironmentProviders } from '@angular/core';
  export class BrowserAnimationsModule { static withConfig(config: { disableAnimations?: boolean }): typeof BrowserAnimationsModule; }
  export class NoopAnimationsModule {}
  export function provideAnimations(): EnvironmentProviders;
  export function provideNoopAnimations(): EnvironmentProviders;
}

declare module '@angular/animations' {
  export interface AnimationMetadata { type: number; }
  export function trigger(name: string, definitions: any[]): any;
  export function state(name: string, styles: any, options?: any): any;
  export function style(tokens: any): any;
  export function transition(stateChangeExpr: any, steps: any, options?: any): any;
  export function animate(timings: string | number, styles?: any): any;
  export function keyframes(steps: any[]): any;
  export function query(selector: string, animation: any, options?: any): any;
  export function stagger(timings: string | number, animation: any): any;
  export function group(steps: any[], options?: any): any;
  export function sequence(steps: any[], options?: any): any;
  export function animateChild(options?: any): any;
  export const AUTO_STYLE: string;
}
