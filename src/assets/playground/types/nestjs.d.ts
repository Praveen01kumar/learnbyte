// Ambient typings for the in-browser NestJS 10 emulation (and class-validator / class-transformer / config).
// They cover the surface the emulation implements; they are not copies of the real packages' typings.
// Only `rxjs` (types/rxjs.d.ts) is imported, for the Observable returned by interceptors.

declare namespace Reflect {
  function defineMetadata(metadataKey: any, metadataValue: any, target: object, propertyKey?: string | symbol): void;
  function getMetadata(metadataKey: any, target: object, propertyKey?: string | symbol): any;
  function getOwnMetadata(metadataKey: any, target: object, propertyKey?: string | symbol): any;
  function hasMetadata(metadataKey: any, target: object, propertyKey?: string | symbol): boolean;
  function hasOwnMetadata(metadataKey: any, target: object, propertyKey?: string | symbol): boolean;
  function deleteMetadata(metadataKey: any, target: object, propertyKey?: string | symbol): boolean;
  function getMetadataKeys(target: object, propertyKey?: string | symbol): any[];
  function getOwnMetadataKeys(target: object, propertyKey?: string | symbol): any[];
  function metadata(metadataKey: any, metadataValue: any): {
    (target: Function): void;
    (target: object, propertyKey: string | symbol): void;
  };
  function decorate(decorators: Array<ClassDecorator | MethodDecorator | PropertyDecorator>, target: object, propertyKey?: string | symbol): any;
}

declare module 'reflect-metadata' {}

// ====================================================================== @nestjs/common
declare module '@nestjs/common' {
  import type { Observable } from 'rxjs';

  export interface Type<T = any> extends Function {
    new (...args: any[]): T;
  }
  export type Abstract<T> = Function & { prototype: T };
  export type InjectionToken = string | symbol | Type<any> | Abstract<any> | Function;
  export type OptionalFactoryDependency = { token: InjectionToken; optional: boolean };

  // ------------------------------------------------------------------ modules & providers
  export interface ClassProvider<T = any> {
    provide: InjectionToken;
    useClass: Type<T>;
    scope?: Scope;
    inject?: never;
  }
  export interface ValueProvider<T = any> {
    provide: InjectionToken;
    useValue: T;
  }
  export interface FactoryProvider<T = any> {
    provide: InjectionToken;
    useFactory: (...args: any[]) => T | Promise<T>;
    inject?: Array<InjectionToken | OptionalFactoryDependency>;
    scope?: Scope;
  }
  export interface ExistingProvider<T = any> {
    provide: InjectionToken;
    useExisting: any;
  }
  export type Provider<T = any> = Type<any> | ClassProvider<T> | ValueProvider<T> | FactoryProvider<T> | ExistingProvider<T>;
  export interface ForwardReference<T = any> {
    forwardRef: T;
  }
  export interface DynamicModule extends ModuleMetadata {
    module: Type<any>;
    global?: boolean;
  }
  export interface ModuleMetadata {
    imports?: Array<Type<any> | DynamicModule | Promise<DynamicModule> | ForwardReference>;
    controllers?: Type<any>[];
    providers?: Provider[];
    exports?: Array<DynamicModule | Promise<DynamicModule> | string | symbol | Provider | ForwardReference | Abstract<any> | Function>;
  }
  export function Module(metadata: ModuleMetadata): ClassDecorator;
  export function Global(): ClassDecorator;
  export function Injectable(options?: { scope?: Scope; durable?: boolean }): ClassDecorator;
  export function Inject(token?: InjectionToken | ForwardReference): PropertyDecorator & ParameterDecorator;
  export function Optional(): PropertyDecorator & ParameterDecorator;
  export function forwardRef<T = any>(fn: () => T): ForwardReference<() => T>;
  export enum Scope {
    DEFAULT = 0,
    TRANSIENT = 1,
    REQUEST = 2,
  }
  export interface NestModule {
    configure(consumer: MiddlewareConsumer): any;
  }
  export interface OnModuleInit {
    onModuleInit(): any;
  }
  export interface OnApplicationBootstrap {
    onApplicationBootstrap(): any;
  }
  export interface OnModuleDestroy {
    onModuleDestroy(): any;
  }
  export interface BeforeApplicationShutdown {
    beforeApplicationShutdown(signal?: string): any;
  }
  export interface OnApplicationShutdown {
    onApplicationShutdown(signal?: string): any;
  }

  // ------------------------------------------------------------------ routing decorators
  export interface ControllerOptions {
    path?: string | string[];
    host?: string | string[];
    version?: string | string[] | symbol;
    scope?: Scope;
  }
  export function Controller(): ClassDecorator;
  export function Controller(prefix: string | string[]): ClassDecorator;
  export function Controller(options: ControllerOptions): ClassDecorator;
  export function Get(path?: string | string[]): MethodDecorator;
  export function Post(path?: string | string[]): MethodDecorator;
  export function Put(path?: string | string[]): MethodDecorator;
  export function Patch(path?: string | string[]): MethodDecorator;
  export function Delete(path?: string | string[]): MethodDecorator;
  export function Options(path?: string | string[]): MethodDecorator;
  export function Head(path?: string | string[]): MethodDecorator;
  export function All(path?: string | string[]): MethodDecorator;
  export function HttpCode(statusCode: number): MethodDecorator;
  export function Header(name: string, value: string): MethodDecorator;
  export function Redirect(url?: string, statusCode?: number): MethodDecorator;
  export function Render(template: string): MethodDecorator;
  export function Version(version: string | string[] | symbol): MethodDecorator & ClassDecorator;
  export function SetMetadata<K = string, V = any>(metadataKey: K, metadataValue: V): CustomDecorator<K>;
  export type CustomDecorator<TKey = string> = MethodDecorator & ClassDecorator & { KEY: TKey };
  export function applyDecorators(...decorators: Array<ClassDecorator | MethodDecorator | PropertyDecorator>): <T>(target: any, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<T>) => void;
  export function UseGuards(...guards: Array<CanActivate | Function>): MethodDecorator & ClassDecorator;
  export function UseInterceptors(...interceptors: Array<NestInterceptor | Function>): MethodDecorator & ClassDecorator;
  export function UsePipes(...pipes: Array<PipeTransform | Function>): MethodDecorator & ClassDecorator;
  export function UseFilters(...filters: Array<ExceptionFilter | Function>): MethodDecorator & ClassDecorator;
  export function Catch(...exceptions: Array<Type<any> | Function>): ClassDecorator;
  export function SerializeOptions(options: Record<string, any>): MethodDecorator & ClassDecorator;

  // ------------------------------------------------------------------ parameter decorators
  export function Param(): ParameterDecorator;
  export function Param(...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Param(property: string, ...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Query(): ParameterDecorator;
  export function Query(...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Query(property: string, ...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Body(): ParameterDecorator;
  export function Body(...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Body(property: string, ...pipes: Array<Type<PipeTransform> | PipeTransform>): ParameterDecorator;
  export function Headers(): ParameterDecorator;
  export function Headers(property: string): ParameterDecorator;
  export function Session(): ParameterDecorator;
  export function HostParam(property?: string): ParameterDecorator;
  export function RawBody(): ParameterDecorator;
  export function Ip(): ParameterDecorator;
  export function Req(): ParameterDecorator;
  export function Request(): ParameterDecorator;
  export function Res(options?: { passthrough: boolean }): ParameterDecorator;
  export function Response(options?: { passthrough: boolean }): ParameterDecorator;
  export function Next(): ParameterDecorator;
  export function createParamDecorator<FactoryData = any, FactoryInput = any, FactoryOutput = any>(
    factory: (data: FactoryData, input: FactoryInput) => FactoryOutput,
  ): (...dataOrPipes: Array<(FactoryData | Type<PipeTransform> | PipeTransform)>) => ParameterDecorator;

  // ------------------------------------------------------------------ enums
  export enum HttpStatus {
    CONTINUE = 100,
    SWITCHING_PROTOCOLS = 101,
    OK = 200,
    CREATED = 201,
    ACCEPTED = 202,
    NON_AUTHORITATIVE_INFORMATION = 203,
    NO_CONTENT = 204,
    RESET_CONTENT = 205,
    PARTIAL_CONTENT = 206,
    AMBIGUOUS = 300,
    MOVED_PERMANENTLY = 301,
    FOUND = 302,
    SEE_OTHER = 303,
    NOT_MODIFIED = 304,
    TEMPORARY_REDIRECT = 307,
    PERMANENT_REDIRECT = 308,
    BAD_REQUEST = 400,
    UNAUTHORIZED = 401,
    PAYMENT_REQUIRED = 402,
    FORBIDDEN = 403,
    NOT_FOUND = 404,
    METHOD_NOT_ALLOWED = 405,
    NOT_ACCEPTABLE = 406,
    REQUEST_TIMEOUT = 408,
    CONFLICT = 409,
    GONE = 410,
    LENGTH_REQUIRED = 411,
    PRECONDITION_FAILED = 412,
    PAYLOAD_TOO_LARGE = 413,
    URI_TOO_LONG = 414,
    UNSUPPORTED_MEDIA_TYPE = 415,
    REQUESTED_RANGE_NOT_SATISFIABLE = 416,
    EXPECTATION_FAILED = 417,
    I_AM_A_TEAPOT = 418,
    UNPROCESSABLE_ENTITY = 422,
    TOO_MANY_REQUESTS = 429,
    INTERNAL_SERVER_ERROR = 500,
    NOT_IMPLEMENTED = 501,
    BAD_GATEWAY = 502,
    SERVICE_UNAVAILABLE = 503,
    GATEWAY_TIMEOUT = 504,
    HTTP_VERSION_NOT_SUPPORTED = 505,
  }
  export enum RequestMethod {
    GET = 0,
    POST = 1,
    PUT = 2,
    DELETE = 3,
    PATCH = 4,
    ALL = 5,
    OPTIONS = 6,
    HEAD = 7,
  }
  export enum VersioningType {
    URI = 0,
    HEADER = 1,
    MEDIA_TYPE = 2,
    CUSTOM = 3,
  }
  export const VERSION_NEUTRAL: unique symbol;

  // ------------------------------------------------------------------ execution context
  export interface ArgumentsHost {
    getArgs<T extends Array<any> = any[]>(): T;
    getArgByIndex<T = any>(index: number): T;
    switchToRpc(): { getData<T = any>(): T; getContext<T = any>(): T };
    switchToHttp(): HttpArgumentsHost;
    switchToWs(): { getData<T = any>(): T; getClient<T = any>(): T };
    getType<TContext extends string = 'http' | 'rpc' | 'ws'>(): TContext;
  }
  export interface HttpArgumentsHost {
    getRequest<T = any>(): T;
    getResponse<T = any>(): T;
    getNext<T = any>(): T;
  }
  export interface ExecutionContext extends ArgumentsHost {
    getClass<T = any>(): Type<T>;
    getHandler(): Function;
  }

  // ------------------------------------------------------------------ guards, interceptors, pipes, filters, middleware
  export interface CanActivate {
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean>;
  }
  export interface CallHandler<T = any> {
    handle(): Observable<T>;
  }
  export interface NestInterceptor<T = any, R = any> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<R> | Promise<Observable<R>>;
  }
  export interface ArgumentMetadata {
    readonly type: 'body' | 'query' | 'param' | 'custom';
    readonly metatype?: Type<any> | undefined;
    readonly data?: string | undefined;
  }
  export interface PipeTransform<T = any, R = any> {
    transform(value: T, metadata: ArgumentMetadata): R;
  }
  export interface ExceptionFilter<T = any> {
    catch(exception: T, host: ArgumentsHost): any;
  }
  export interface NestMiddleware<TRequest = any, TResponse = any> {
    use(req: TRequest, res: TResponse, next: (error?: any) => void): any;
  }
  export interface RouteInfo {
    path: string;
    method: RequestMethod;
    version?: string | string[];
  }
  export interface MiddlewareConfigProxy {
    exclude(...routes: Array<string | RouteInfo>): MiddlewareConfigProxy;
    forRoutes(...routes: Array<string | Type<any> | RouteInfo>): MiddlewareConsumer;
  }
  export interface MiddlewareConsumer {
    apply(...middleware: Array<Type<any> | Function>): MiddlewareConfigProxy;
  }

  // ------------------------------------------------------------------ exceptions
  export interface HttpExceptionOptions {
    cause?: unknown;
    description?: string;
  }
  export class HttpException extends Error {
    constructor(response: string | Record<string, any>, status: number, options?: HttpExceptionOptions);
    cause: unknown;
    initMessage(): void;
    getResponse(): string | object;
    getStatus(): number;
    static createBody(objectOrErrorMessage?: object | string, description?: string, statusCode?: number): object;
  }
  type ExceptionArgs = string | object | any;
  export class BadRequestException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class UnauthorizedException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class NotFoundException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class ForbiddenException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class NotAcceptableException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class RequestTimeoutException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class ConflictException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class GoneException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class HttpVersionNotSupportedException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class PayloadTooLargeException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class UnsupportedMediaTypeException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class UnprocessableEntityException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class InternalServerErrorException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class NotImplementedException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class ImATeapotException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class MethodNotAllowedException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class BadGatewayException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class ServiceUnavailableException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class GatewayTimeoutException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }
  export class PreconditionFailedException extends HttpException { constructor(objectOrError?: ExceptionArgs, descriptionOrOptions?: string | HttpExceptionOptions); }

  // ------------------------------------------------------------------ logger
  export type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal';
  export interface LoggerService {
    log(message: any, ...optionalParams: any[]): any;
    error(message: any, ...optionalParams: any[]): any;
    warn(message: any, ...optionalParams: any[]): any;
    debug?(message: any, ...optionalParams: any[]): any;
    verbose?(message: any, ...optionalParams: any[]): any;
    fatal?(message: any, ...optionalParams: any[]): any;
    setLogLevels?(levels: LogLevel[]): any;
  }
  export class ConsoleLogger implements LoggerService {
    constructor(context?: string, options?: { logLevels?: LogLevel[]; timestamp?: boolean });
    log(message: any, ...optionalParams: any[]): void;
    error(message: any, ...optionalParams: any[]): void;
    warn(message: any, ...optionalParams: any[]): void;
    debug(message: any, ...optionalParams: any[]): void;
    verbose(message: any, ...optionalParams: any[]): void;
    fatal(message: any, ...optionalParams: any[]): void;
    setLogLevels(levels: LogLevel[]): void;
  }
  export class Logger implements LoggerService {
    protected context?: string;
    constructor();
    constructor(context: string);
    constructor(context: string, options?: { timestamp?: boolean });
    log(message: any, ...optionalParams: any[]): void;
    error(message: any, ...optionalParams: any[]): void;
    warn(message: any, ...optionalParams: any[]): void;
    debug(message: any, ...optionalParams: any[]): void;
    verbose(message: any, ...optionalParams: any[]): void;
    fatal(message: any, ...optionalParams: any[]): void;
    static log(message: any, context?: string): void;
    static log(message: any, ...optionalParams: any[]): void;
    static error(message: any, stackOrContext?: string): void;
    static error(message: any, ...optionalParams: any[]): void;
    static warn(message: any, context?: string): void;
    static warn(message: any, ...optionalParams: any[]): void;
    static debug(message: any, context?: string): void;
    static debug(message: any, ...optionalParams: any[]): void;
    static verbose(message: any, context?: string): void;
    static verbose(message: any, ...optionalParams: any[]): void;
    static fatal(message: any, context?: string): void;
    static fatal(message: any, ...optionalParams: any[]): void;
    static overrideLogger(logger: LoggerService | LogLevel[] | boolean): void;
  }

  // ------------------------------------------------------------------ Reflector
  export class Reflector {
    get<TResult = any, TKey = any>(metadataKeyOrDecorator: TKey, target: Type<any> | Function): TResult;
    getAll<TResult extends any[] = any[], TKey = any>(metadataKeyOrDecorator: TKey, targets: Array<Type<any> | Function>): TResult;
    getAllAndMerge<TResult extends any[] = any[], TKey = any>(metadataKeyOrDecorator: TKey, targets: Array<Type<any> | Function>): TResult;
    getAllAndOverride<TResult = any, TKey = any>(metadataKeyOrDecorator: TKey, targets: Array<Type<any> | Function>): TResult;
    static createDecorator<TParam = any>(options?: { key?: string }): ((opts?: TParam) => CustomDecorator<string>) & { KEY: string };
  }

  // ------------------------------------------------------------------ pipes
  export interface ValidationError {
    target?: object;
    property: string;
    value?: any;
    constraints?: { [type: string]: string };
    children?: ValidationError[];
    contexts?: { [type: string]: any };
  }
  export interface ValidationPipeOptions {
    transform?: boolean;
    transformOptions?: Record<string, any>;
    disableErrorMessages?: boolean;
    errorHttpStatusCode?: number;
    exceptionFactory?: (errors: ValidationError[]) => any;
    whitelist?: boolean;
    forbidNonWhitelisted?: boolean;
    forbidUnknownValues?: boolean;
    skipMissingProperties?: boolean;
    skipNullProperties?: boolean;
    skipUndefinedProperties?: boolean;
    stopAtFirstError?: boolean;
    validateCustomDecorators?: boolean;
    expectedType?: Type<any>;
    always?: boolean;
    groups?: string[];
    dismissDefaultMessages?: boolean;
  }
  export class ValidationPipe implements PipeTransform<any> {
    constructor(options?: ValidationPipeOptions);
    transform(value: any, metadata: ArgumentMetadata): Promise<any>;
  }
  export interface ParseOptions {
    errorHttpStatusCode?: number;
    exceptionFactory?: (error: string) => any;
  }
  export class ParseIntPipe implements PipeTransform<string, Promise<number>> {
    constructor(options?: ParseOptions);
    transform(value: string, metadata: ArgumentMetadata): Promise<number>;
  }
  export class ParseFloatPipe implements PipeTransform<string, Promise<number>> {
    constructor(options?: ParseOptions);
    transform(value: string, metadata: ArgumentMetadata): Promise<number>;
  }
  export class ParseBoolPipe implements PipeTransform<string | boolean, Promise<boolean>> {
    constructor(options?: ParseOptions);
    transform(value: string | boolean, metadata: ArgumentMetadata): Promise<boolean>;
  }
  export class ParseUUIDPipe implements PipeTransform<string, Promise<string>> {
    constructor(options?: ParseOptions & { version?: '3' | '4' | '5' | 'all'; optional?: boolean });
    transform(value: string, metadata: ArgumentMetadata): Promise<string>;
  }
  export class ParseEnumPipe<T = any> implements PipeTransform<T, Promise<T>> {
    constructor(enumType: T, options?: ParseOptions);
    transform(value: T, metadata: ArgumentMetadata): Promise<T>;
  }
  export class ParseArrayPipe implements PipeTransform {
    constructor(options?: ParseOptions & { items?: Type<any>; separator?: string; optional?: boolean; whitelist?: boolean; forbidNonWhitelisted?: boolean });
    transform(value: any, metadata: ArgumentMetadata): Promise<any>;
  }
  export class DefaultValuePipe<T = any, R = any> implements PipeTransform<T, T | R> {
    constructor(defaultValue: R);
    transform(value?: T, metadata?: ArgumentMetadata): T | R;
  }
  export class ClassSerializerInterceptor implements NestInterceptor {
    constructor(reflector: Reflector, defaultOptions?: Record<string, any>);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
  }
  export class StreamableFile {
    constructor(data: Uint8Array | string, options?: { type?: string; disposition?: string; length?: number });
    getHeaders(): { type: string; disposition?: string; length?: number };
  }
}

// ====================================================================== @nestjs/core
declare module '@nestjs/core' {
  import type { ArgumentsHost, CanActivate, DynamicModule, ExceptionFilter, InjectionToken, LoggerService, LogLevel, NestInterceptor, PipeTransform, Type, VersioningType } from '@nestjs/common';

  export const APP_GUARD: string;
  export const APP_PIPE: string;
  export const APP_INTERCEPTOR: string;
  export const APP_FILTER: string;
  export const REQUEST: string;
  export const INQUIRER: string;

  export interface HttpServerLike {
    listening: boolean;
    listen(port?: number, hostname?: string, listeningListener?: () => void): this;
    listen(port?: number, listeningListener?: () => void): this;
    close(callback?: (err?: Error) => void): this;
    address(): { address: string; family: string; port: number } | string | null;
    on(event: string, listener: (...args: any[]) => void): this;
  }
  export interface AbstractHttpAdapter {
    getHttpServer(): HttpServerLike;
    getInstance<T = any>(): T;
    getType(): string;
    listen(port: number | string, callback?: () => void): any;
    close(): Promise<void>;
  }
  export class HttpAdapterHost<T extends AbstractHttpAdapter = AbstractHttpAdapter> {
    httpAdapter: T;
  }
  export interface VersioningOptions {
    type: VersioningType;
    header?: string;
    key?: string;
    prefix?: string | false;
    defaultVersion?: string | string[] | symbol;
    extractor?: (request: any) => string | string[];
  }
  export interface NestApplicationOptions {
    logger?: LoggerService | LogLevel[] | false;
    abortOnError?: boolean | undefined;
    cors?: boolean | Record<string, any>;
    bodyParser?: boolean;
    rawBody?: boolean;
    bufferLogs?: boolean;
    autoFlushLogs?: boolean;
    snapshot?: boolean;
    forceCloseConnections?: boolean;
  }
  export interface INestApplicationContext {
    get<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, options?: { strict?: boolean; each?: boolean }): TResult;
    resolve<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, contextId?: object, options?: { strict?: boolean }): Promise<TResult>;
    select<T>(module: Type<T> | DynamicModule): INestApplicationContext;
    init(): Promise<this>;
    close(signal?: string): Promise<void>;
    useLogger(logger: LoggerService | LogLevel[] | false): void;
    enableShutdownHooks(signals?: string[]): this;
    flushLogs(): void;
  }
  export interface INestApplication extends INestApplicationContext {
    use(...args: any[]): this;
    enableCors(options?: Record<string, any>): this;
    enableVersioning(options?: VersioningOptions): this;
    setGlobalPrefix(prefix: string, options?: { exclude?: Array<string | { path: string; method: number }> }): this;
    useGlobalFilters(...filters: ExceptionFilter[]): this;
    useGlobalPipes(...pipes: PipeTransform<any>[]): this;
    useGlobalInterceptors(...interceptors: NestInterceptor[]): this;
    useGlobalGuards(...guards: CanActivate[]): this;
    listen(port: number | string, callback?: () => void): Promise<any>;
    listen(port: number | string, hostname: string, callback?: () => void): Promise<any>;
    getUrl(): Promise<string>;
    getHttpServer(): any;
    getHttpAdapter(): AbstractHttpAdapter;
  }
  export namespace NestFactory {
    function create<T extends INestApplication = INestApplication>(module: any, options?: NestApplicationOptions): Promise<T>;
    function create<T extends INestApplication = INestApplication>(module: any, httpAdapter: any, options?: NestApplicationOptions): Promise<T>;
    function createApplicationContext(module: any, options?: NestApplicationOptions): Promise<INestApplicationContext>;
  }
  export class ModuleRef {
    get<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, options?: { strict?: boolean }): TResult;
    resolve<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, contextId?: object, options?: { strict?: boolean }): Promise<TResult>;
    create<T = any>(type: Type<T>): Promise<T>;
  }
  export { Reflector } from '@nestjs/common';
  export class BaseExceptionFilter<T = any> implements ExceptionFilter<T> {
    constructor(applicationRef?: AbstractHttpAdapter);
    catch(exception: T, host: ArgumentsHost): void;
  }
}

// ====================================================================== @nestjs/platform-express
declare module '@nestjs/platform-express' {
  import type { INestApplication } from '@nestjs/core';
  export class ExpressAdapter {
    constructor(instance?: any);
    getInstance<T = any>(): T;
    getHttpServer(): any;
  }
  export interface NestExpressApplication extends INestApplication {
    useStaticAssets(path: string, options?: { prefix?: string; index?: boolean | string; maxAge?: number | string }): this;
    setBaseViewsDir(path: string | string[]): this;
    setViewEngine(engine: string): this;
    getHttpAdapter(): any;
  }
  export const NestExpressApplication: { new (): never };
}

// ====================================================================== @nestjs/testing
declare module '@nestjs/testing' {
  import type { ModuleMetadata, Type } from '@nestjs/common';
  import type { INestApplication, INestApplicationContext, NestApplicationOptions } from '@nestjs/core';

  export interface OverrideBy {
    useValue(value: any): TestingModuleBuilder;
    useFactory(options: { factory: (...args: any[]) => any; inject?: any[] }): TestingModuleBuilder;
    useClass(metatype: any): TestingModuleBuilder;
  }
  export interface OverrideModule {
    useModule(newModule: any): TestingModuleBuilder;
  }
  export class TestingModuleBuilder {
    overrideProvider(typeOrToken: any): OverrideBy;
    overrideGuard(typeOrToken: any): OverrideBy;
    overrideInterceptor(typeOrToken: any): OverrideBy;
    overridePipe(typeOrToken: any): OverrideBy;
    overrideFilter(typeOrToken: any): OverrideBy;
    overrideModule(moduleToOverride: any): OverrideModule;
    compile(): Promise<TestingModule>;
  }
  export class TestingModule implements INestApplicationContext {
    get<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, options?: { strict?: boolean; each?: boolean }): TResult;
    resolve<TInput = any, TResult = TInput>(typeOrToken: Type<TInput> | Function | string | symbol, contextId?: object, options?: { strict?: boolean }): Promise<TResult>;
    select<T>(module: Type<T> | { module: Type<any> }): INestApplicationContext;
    init(): Promise<this>;
    close(signal?: string): Promise<void>;
    useLogger(logger: any): void;
    enableShutdownHooks(signals?: string[]): this;
    flushLogs(): void;
    createNestApplication<T extends INestApplication = INestApplication>(options?: NestApplicationOptions): T;
    createNestApplication<T extends INestApplication = INestApplication>(httpAdapter: any, options?: NestApplicationOptions): T;
    createNestApplicationContext(): INestApplicationContext;
  }
  export class Test {
    static createTestingModule(metadata: ModuleMetadata): TestingModuleBuilder;
  }
}

// ====================================================================== @nestjs/config
declare module '@nestjs/config' {
  import type { DynamicModule, Type } from '@nestjs/common';

  export type ConfigFactory<T = Record<string, any>> = (() => T | Promise<T>) & { KEY?: string; asProvider?: () => any };
  export interface ConfigModuleOptions {
    isGlobal?: boolean;
    cache?: boolean;
    ignoreEnvFile?: boolean;
    ignoreEnvVars?: boolean;
    envFilePath?: string | string[];
    encoding?: string;
    expandVariables?: boolean | { ignoreProcessEnv?: boolean };
    load?: Array<ConfigFactory | Promise<ConfigFactory>>;
    validate?: (config: Record<string, any>) => Record<string, any>;
    validationSchema?: any;
    validationOptions?: Record<string, any>;
  }
  export class ConfigModule {
    static forRoot(options?: ConfigModuleOptions): DynamicModule;
    static forFeature(config: ConfigFactory): DynamicModule;
  }
  export class ConfigService<K = Record<string, any>, WasValidated extends boolean = false> {
    constructor(internalConfig?: Record<string, any>);
    get<T = any>(propertyPath: keyof K | string): T | undefined;
    get<T = any>(propertyPath: keyof K | string, defaultValue: T): T;
    getOrThrow<T = any>(propertyPath: keyof K | string, defaultValue?: T): T;
    set(propertyPath: keyof K | string, value: any): void;
  }
  export function registerAs<TConfig extends Record<string, any>, TFactory extends () => TConfig | Promise<TConfig> = () => TConfig>(
    token: string,
    configFactory: TFactory,
  ): TFactory & { KEY: string; asProvider(): any };
  export class ConfigHostModule {}
}

// ====================================================================== @nestjs/mapped-types
declare module '@nestjs/mapped-types' {
  import type { Type } from '@nestjs/common';
  export function PartialType<T>(classRef: Type<T>): Type<Partial<T>>;
  export function PickType<T, K extends keyof T>(classRef: Type<T>, keys: readonly K[]): Type<Pick<T, (typeof keys)[number]>>;
  export function OmitType<T, K extends keyof T>(classRef: Type<T>, keys: readonly K[]): Type<Omit<T, (typeof keys)[number]>>;
  export function IntersectionType<A, B>(classARef: Type<A>, classBRef: Type<B>): Type<A & B>;
}

// ====================================================================== class-transformer
declare module 'class-transformer' {
  export interface ClassTransformOptions {
    strategy?: 'excludeAll' | 'exposeAll';
    excludeExtraneousValues?: boolean;
    groups?: string[];
    version?: number;
    excludePrefixes?: string[];
    enableImplicitConversion?: boolean;
    exposeDefaultValues?: boolean;
    exposeUnsetFields?: boolean;
  }
  export interface TransformFnParams {
    value: any;
    key: string;
    obj: any;
    type: number;
    options: ClassTransformOptions;
  }
  export function plainToInstance<T, V>(cls: new (...args: any[]) => T, plain: V[], options?: ClassTransformOptions): T[];
  export function plainToInstance<T, V>(cls: new (...args: any[]) => T, plain: V, options?: ClassTransformOptions): T;
  export const plainToClass: typeof plainToInstance;
  export function instanceToPlain<T>(object: T[], options?: ClassTransformOptions): Record<string, any>[];
  export function instanceToPlain<T>(object: T, options?: ClassTransformOptions): Record<string, any>;
  export const classToPlain: typeof instanceToPlain;
  export function instanceToInstance<T>(object: T, options?: ClassTransformOptions): T;
  export function Type(typeFunction?: (type?: { newObject: any; object: Record<string, any>; property: string }) => Function, options?: { discriminator?: object; keepDiscriminatorProperty?: boolean }): PropertyDecorator;
  export function Expose(options?: { name?: string; since?: number; until?: number; groups?: string[]; toClassOnly?: boolean; toPlainOnly?: boolean }): PropertyDecorator & MethodDecorator;
  export function Exclude(options?: { toClassOnly?: boolean; toPlainOnly?: boolean }): PropertyDecorator & MethodDecorator & ClassDecorator;
  export function Transform(transformFn: (params: TransformFnParams) => any, options?: { since?: number; until?: number; groups?: string[]; toClassOnly?: boolean; toPlainOnly?: boolean }): PropertyDecorator;
}

// ====================================================================== class-validator
declare module 'class-validator' {
  export interface ValidationOptions {
    each?: boolean;
    message?: string | ((validationArguments: ValidationArguments) => string);
    groups?: string[];
    always?: boolean;
    context?: any;
  }
  export interface ValidationArguments {
    value: any;
    constraints: any[];
    targetName: string;
    object: object;
    property: string;
  }
  export interface ValidatorOptions {
    skipMissingProperties?: boolean;
    skipNullProperties?: boolean;
    skipUndefinedProperties?: boolean;
    whitelist?: boolean;
    forbidNonWhitelisted?: boolean;
    groups?: string[];
    dismissDefaultMessages?: boolean;
    validationError?: { target?: boolean; value?: boolean };
    forbidUnknownValues?: boolean;
    stopAtFirstError?: boolean;
  }
  export class ValidationError {
    target?: object;
    property: string;
    value?: any;
    constraints?: { [type: string]: string };
    children?: ValidationError[];
    contexts?: { [type: string]: any };
    toString(shouldDecorate?: boolean, hasParent?: boolean, parentPath?: string, showConstraintMessages?: boolean): string;
  }
  export function validate(object: object, validatorOptions?: ValidatorOptions): Promise<ValidationError[]>;
  export function validateSync(object: object, validatorOptions?: ValidatorOptions): ValidationError[];
  export function validateOrReject(object: object, validatorOptions?: ValidatorOptions): Promise<void>;

  type PD = PropertyDecorator;
  export function IsOptional(validationOptions?: ValidationOptions): PD;
  export function ValidateIf(condition: (object: any, value: any) => boolean, validationOptions?: ValidationOptions): PD;
  export function ValidateNested(validationOptions?: ValidationOptions): PD;
  export function Allow(validationOptions?: ValidationOptions): PD;
  export function Validate(constraintClass: Function, validationOptions?: ValidationOptions): PD;
  export function Validate(constraintClass: Function, constraints?: any[], validationOptions?: ValidationOptions): PD;
  export function ValidatorConstraint(options?: { name?: string; async?: boolean }): ClassDecorator;
  export interface ValidatorConstraintInterface {
    validate(value: any, validationArguments?: ValidationArguments): boolean | Promise<boolean>;
    defaultMessage?(validationArguments?: ValidationArguments): string;
  }
  export interface ValidationDecoratorOptions {
    name: string;
    target: Function;
    propertyName: string;
    constraints?: any[];
    options?: ValidationOptions;
    validator: ValidatorConstraintInterface | Function;
    async?: boolean;
  }
  export function registerDecorator(options: ValidationDecoratorOptions): void;
  export function buildMessage(impl: (eachPrefix: string, args?: ValidationArguments) => string, validationOptions?: ValidationOptions): (validationArguments?: ValidationArguments) => string;

  export function IsString(validationOptions?: ValidationOptions): PD;
  export function IsNumber(options?: { allowNaN?: boolean; allowInfinity?: boolean; maxDecimalPlaces?: number }, validationOptions?: ValidationOptions): PD;
  export function IsInt(validationOptions?: ValidationOptions): PD;
  export function IsBoolean(validationOptions?: ValidationOptions): PD;
  export function IsEmail(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function IsNotEmpty(validationOptions?: ValidationOptions): PD;
  export function IsEmpty(validationOptions?: ValidationOptions): PD;
  export function IsDefined(validationOptions?: ValidationOptions): PD;
  export function IsEnum(entity: object, validationOptions?: ValidationOptions): PD;
  export function IsArray(validationOptions?: ValidationOptions): PD;
  export function IsObject(validationOptions?: ValidationOptions): PD;
  export function IsNotEmptyObject(options?: { nullable?: boolean }, validationOptions?: ValidationOptions): PD;
  export function IsDate(validationOptions?: ValidationOptions): PD;
  export function IsUUID(version?: '3' | '4' | '5' | 'all' | 3 | 4 | 5, validationOptions?: ValidationOptions): PD;
  export function IsUrl(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function IsURL(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function Min(min: number, validationOptions?: ValidationOptions): PD;
  export function Max(max: number, validationOptions?: ValidationOptions): PD;
  export function IsPositive(validationOptions?: ValidationOptions): PD;
  export function IsNegative(validationOptions?: ValidationOptions): PD;
  export function Length(min: number, max?: number, validationOptions?: ValidationOptions): PD;
  export function MinLength(min: number, validationOptions?: ValidationOptions): PD;
  export function MaxLength(max: number, validationOptions?: ValidationOptions): PD;
  export function Matches(pattern: RegExp, validationOptions?: ValidationOptions): PD;
  export function Matches(pattern: string, modifiers?: string, validationOptions?: ValidationOptions): PD;
  export function IsIn(values: readonly any[], validationOptions?: ValidationOptions): PD;
  export function IsNotIn(values: readonly any[], validationOptions?: ValidationOptions): PD;
  export function ArrayMinSize(min: number, validationOptions?: ValidationOptions): PD;
  export function ArrayMaxSize(max: number, validationOptions?: ValidationOptions): PD;
  export function ArrayNotEmpty(validationOptions?: ValidationOptions): PD;
  export function ArrayUnique(identifier?: (element: any) => any, validationOptions?: ValidationOptions): PD;
  export function IsAlpha(locale?: string, validationOptions?: ValidationOptions): PD;
  export function IsAlphanumeric(locale?: string, validationOptions?: ValidationOptions): PD;
  export function IsNumberString(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function IsBooleanString(validationOptions?: ValidationOptions): PD;
  export function IsISO8601(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function IsDateString(options?: Record<string, any>, validationOptions?: ValidationOptions): PD;
  export function IsJSON(validationOptions?: ValidationOptions): PD;
  export function IsLowercase(validationOptions?: ValidationOptions): PD;
  export function IsUppercase(validationOptions?: ValidationOptions): PD;
  export function Contains(seed: string, validationOptions?: ValidationOptions): PD;
  export function IsPort(validationOptions?: ValidationOptions): PD;
  export function IsIP(version?: '4' | '6' | 4 | 6, validationOptions?: ValidationOptions): PD;
  export function Equals(comparison: any, validationOptions?: ValidationOptions): PD;
  export function NotEquals(comparison: any, validationOptions?: ValidationOptions): PD;
  export function IsDivisibleBy(num: number, validationOptions?: ValidationOptions): PD;
}
