// Ambient typings for the in-browser Express 4 emulation and the companion packages used with it.
// They describe the common surface of the real packages; they are not copies of @types/*.
// Only local structural interfaces are used, so this file also works without node.d.ts.

declare namespace Express {
  // Extend these from your own code with `declare global { namespace Express { interface Request { user?: User } } }`.
  interface Request {
    session: import('express-session').Session & Partial<import('express-session').SessionData>;
    sessionID: string;
    sessionStore: import('express-session').Store;
    rateLimit?: import('express-rate-limit').RateLimitInfo;
    file?: any;
    files?: any;
  }
  interface Response {}
  interface Application {}
  interface Locals {}
}

declare module 'express' {
  // ------------------------------------------------------------------ minimal Node shapes
  interface ListenerLike {
    (...args: any[]): void;
  }
  interface EventEmitterLike {
    on(event: string, listener: ListenerLike): this;
    once(event: string, listener: ListenerLike): this;
    off(event: string, listener: ListenerLike): this;
    emit(event: string, ...args: any[]): boolean;
    addListener(event: string, listener: ListenerLike): this;
    removeListener(event: string, listener: ListenerLike): this;
  }
  interface IncomingMessageLike extends EventEmitterLike {
    headers: { [name: string]: string | string[] | undefined };
    method?: string;
    url?: string;
    httpVersion: string;
    httpVersionMajor: number;
    httpVersionMinor: number;
    socket: { remoteAddress?: string; remotePort?: number; encrypted?: boolean };
    setEncoding(encoding: string): this;
    pipe<T>(destination: T): T;
  }
  interface ServerResponseLike extends EventEmitterLike {
    statusCode: number;
    statusMessage: string;
    headersSent: boolean;
    writableEnded: boolean;
    finished: boolean;
    setHeader(name: string, value: number | string | readonly string[]): this;
    getHeader(name: string): number | string | string[] | undefined;
    getHeaders(): { [name: string]: number | string | string[] | undefined };
    hasHeader(name: string): boolean;
    removeHeader(name: string): void;
    writeHead(statusCode: number, headers?: { [name: string]: number | string | readonly string[] }): this;
    write(chunk: string | Uint8Array, cb?: (error?: Error | null) => void): boolean;
    end(cb?: () => void): this;
    end(chunk: string | Uint8Array, cb?: () => void): this;
  }
  interface AddressInfoLike {
    address: string;
    family: string;
    port: number;
  }
  interface Server extends EventEmitterLike {
    listening: boolean;
    listen(port?: number, hostname?: string, listeningListener?: () => void): this;
    listen(port?: number, listeningListener?: () => void): this;
    close(callback?: (err?: Error) => void): this;
    address(): AddressInfoLike | string | null;
  }

  // ------------------------------------------------------------------ request / response
  export interface ParamsDictionary {
    [key: string]: string;
  }
  export interface ParsedQs {
    [key: string]: undefined | string | string[] | ParsedQs | ParsedQs[];
  }
  export type PathParams = string | RegExp | Array<string | RegExp>;

  type RemoveTail<S extends string, Tail extends string> = S extends `${infer P}${Tail}` ? P : S;
  type GetRouteParameter<S extends string> = RemoveTail<RemoveTail<RemoveTail<S, `/${string}`>, `-${string}`>, `.${string}`>;
  export type RouteParameters<Route extends string> = string extends Route
    ? ParamsDictionary
    : Route extends `${string}(${string}`
    ? ParamsDictionary
    : Route extends `${string}:${infer Rest}`
    ? (GetRouteParameter<Rest> extends `${infer Name}?` ? { [K in Name]?: string } : { [K in GetRouteParameter<Rest>]: string }) & RouteParameters<Rest>
    : {};

  export interface CookieOptions {
    maxAge?: number;
    signed?: boolean;
    expires?: Date;
    httpOnly?: boolean;
    path?: string;
    domain?: string;
    secure?: boolean;
    encode?: (val: string) => string;
    sameSite?: boolean | 'lax' | 'strict' | 'none';
  }
  export interface Range {
    start: number;
    end: number;
  }

  export interface Request<
    P = ParamsDictionary,
    ResBody = any,
    ReqBody = any,
    ReqQuery = ParsedQs,
    Locals extends Record<string, any> = Record<string, any>,
  > extends IncomingMessageLike, Express.Request {
    params: P;
    query: ReqQuery;
    body: ReqBody;
    cookies: any;
    signedCookies: any;
    secret?: string;
    method: string;
    url: string;
    originalUrl: string;
    baseUrl: string;
    path: string;
    hostname: string;
    host: string;
    ip: string | undefined;
    ips: string[];
    protocol: string;
    secure: boolean;
    xhr: boolean;
    subdomains: string[];
    fresh: boolean;
    stale: boolean;
    route: any;
    app: Application;
    res?: Response<ResBody, Locals>;
    next?: NextFunction;
    get(name: 'set-cookie'): string[] | undefined;
    get(name: string): string | undefined;
    header(name: 'set-cookie'): string[] | undefined;
    header(name: string): string | undefined;
    accepts(): string[];
    accepts(type: string): string | false;
    accepts(type: string[]): string | false;
    accepts(...type: string[]): string | false;
    acceptsCharsets(): string[];
    acceptsCharsets(charset: string): string | false;
    acceptsCharsets(...charset: string[]): string | false;
    acceptsEncodings(): string[];
    acceptsEncodings(encoding: string): string | false;
    acceptsEncodings(...encoding: string[]): string | false;
    acceptsLanguages(): string[];
    acceptsLanguages(lang: string): string | false;
    acceptsLanguages(...lang: string[]): string | false;
    range(size: number, options?: { combine?: boolean }): Range[] | -1 | -2 | undefined;
    is(type: string | string[]): string | false | null;
    param(name: string, defaultValue?: any): string;
  }

  export interface Response<ResBody = any, Locals extends Record<string, any> = Record<string, any>> extends ServerResponseLike, Express.Response {
    status(code: number): this;
    sendStatus(code: number): this;
    links(links: any): this;
    send(body?: ResBody | string | number | boolean | object | Uint8Array | null): this;
    json(body?: ResBody): this;
    jsonp(body?: ResBody): this;
    sendFile(path: string, fn?: (err: Error) => void): void;
    sendFile(path: string, options: { root?: string; maxAge?: number | string; headers?: Record<string, string>; dotfiles?: 'allow' | 'deny' | 'ignore' }, fn?: (err: Error) => void): void;
    download(path: string, fn?: (err: Error) => void): void;
    download(path: string, filename: string, fn?: (err: Error) => void): void;
    contentType(type: string): this;
    type(type: string): this;
    format(obj: Record<string, () => void>): this;
    attachment(filename?: string): this;
    set(field: any): this;
    set(field: string, value?: string | string[]): this;
    header(field: any): this;
    header(field: string, value?: string | string[]): this;
    get(field: string): string | undefined;
    append(field: string, value?: string[] | string): this;
    clearCookie(name: string, options?: CookieOptions): this;
    cookie(name: string, val: string, options?: CookieOptions): this;
    cookie(name: string, val: any, options?: CookieOptions): this;
    location(url: string): this;
    redirect(url: string): void;
    redirect(status: number, url: string): void;
    vary(field: string): this;
    render(view: string, options?: object, callback?: (err: Error, html: string) => void): void;
    render(view: string, callback?: (err: Error, html: string) => void): void;
    locals: Locals & Express.Locals;
    charset: string;
    app: Application;
    req: Request;
  }

  export interface NextFunction {
    (err?: any): void;
    (deferToNext: 'router'): void;
    (deferToNext: 'route'): void;
  }

  export interface RequestHandler<
    P = ParamsDictionary,
    ResBody = any,
    ReqBody = any,
    ReqQuery = ParsedQs,
    Locals extends Record<string, any> = Record<string, any>,
  > {
    (req: Request<P, ResBody, ReqBody, ReqQuery, Locals>, res: Response<ResBody, Locals>, next: NextFunction): void;
  }
  export interface ErrorRequestHandler<
    P = ParamsDictionary,
    ResBody = any,
    ReqBody = any,
    ReqQuery = ParsedQs,
    Locals extends Record<string, any> = Record<string, any>,
  > {
    (err: any, req: Request<P, ResBody, ReqBody, ReqQuery, Locals>, res: Response<ResBody, Locals>, next: NextFunction): void;
  }
  export type RequestHandlerParams<P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>> =
    | RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>
    | ErrorRequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>
    | Array<RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals> | ErrorRequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>>;

  // ------------------------------------------------------------------ routing
  export interface IRouterMatcher<T> {
    <Route extends string, P = RouteParameters<Route>, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>>(
      path: Route,
      ...handlers: Array<RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>>
    ): T;
    <Route extends string, P = RouteParameters<Route>, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>>(
      path: Route,
      ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, Locals>>
    ): T;
    <P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>>(
      path: PathParams,
      ...handlers: Array<RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>>
    ): T;
    <P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>>(
      path: PathParams,
      ...handlers: Array<RequestHandlerParams<P, ResBody, ReqBody, ReqQuery, Locals>>
    ): T;
  }
  export interface IRouterHandler<T> {
    (...handlers: Array<RequestHandler>): T;
    (...handlers: Array<RequestHandlerParams>): T;
    <P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = ParsedQs, Locals extends Record<string, any> = Record<string, any>>(
      ...handlers: Array<RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals>>
    ): T;
  }
  export interface IRouterUse<T> {
    (...handlers: Array<RequestHandler>): T;
    (...handlers: Array<RequestHandlerParams>): T;
    (path: PathParams, ...handlers: Array<RequestHandler>): T;
    (path: PathParams, ...handlers: Array<RequestHandlerParams>): T;
    <P = ParamsDictionary, ResBody = any, ReqBody = any, ReqQuery = ParsedQs>(...handlers: Array<RequestHandler<P, ResBody, ReqBody, ReqQuery>>): T;
  }
  export interface IRoute<Route extends string = string> {
    path: string;
    stack: any;
    all: IRouteHandler<this>;
    get: IRouteHandler<this>;
    post: IRouteHandler<this>;
    put: IRouteHandler<this>;
    delete: IRouteHandler<this>;
    patch: IRouteHandler<this>;
    options: IRouteHandler<this>;
    head: IRouteHandler<this>;
  }
  export interface IRouteHandler<T> {
    (...handlers: Array<RequestHandler>): T;
    (...handlers: Array<RequestHandlerParams>): T;
  }
  export interface IRouter extends RequestHandler {
    param(name: string, handler: (req: Request, res: Response, next: NextFunction, value: any, name: string) => any): this;
    all: IRouterMatcher<this>;
    get: IRouterMatcher<this>;
    post: IRouterMatcher<this>;
    put: IRouterMatcher<this>;
    delete: IRouterMatcher<this>;
    patch: IRouterMatcher<this>;
    options: IRouterMatcher<this>;
    head: IRouterMatcher<this>;
    checkout: IRouterMatcher<this>;
    copy: IRouterMatcher<this>;
    lock: IRouterMatcher<this>;
    merge: IRouterMatcher<this>;
    mkactivity: IRouterMatcher<this>;
    mkcol: IRouterMatcher<this>;
    move: IRouterMatcher<this>;
    'm-search': IRouterMatcher<this>;
    notify: IRouterMatcher<this>;
    purge: IRouterMatcher<this>;
    report: IRouterMatcher<this>;
    search: IRouterMatcher<this>;
    subscribe: IRouterMatcher<this>;
    trace: IRouterMatcher<this>;
    unlock: IRouterMatcher<this>;
    unsubscribe: IRouterMatcher<this>;
    use: IRouterUse<this>;
    route<T extends string>(prefix: T): IRoute<T>;
    route(prefix: PathParams): IRoute;
    stack: any[];
  }
  export interface Router extends IRouter {}
  export interface RouterOptions {
    caseSensitive?: boolean;
    mergeParams?: boolean;
    strict?: boolean;
  }

  // ------------------------------------------------------------------ application
  export interface Application<Locals extends Record<string, any> = Record<string, any>> extends EventEmitterLike, IRouter, Express.Application {
    (req: IncomingMessageLike | Request, res: ServerResponseLike | Response, next?: NextFunction): void;
    init(): void;
    defaultConfiguration(): void;
    engine(ext: string, fn: (path: string, options: object, callback: (e: any, rendered?: string) => void) => void): this;
    set(setting: string, val: any): this;
    get: ((name: string) => any) & IRouterMatcher<this>;
    enable(setting: string): this;
    disable(setting: string): this;
    enabled(setting: string): boolean;
    disabled(setting: string): boolean;
    path(): string;
    listen(port: number, hostname: string, backlog: number, callback?: () => void): Server;
    listen(port: number, hostname: string, callback?: () => void): Server;
    listen(port: number, callback?: () => void): Server;
    listen(callback?: () => void): Server;
    listen(path: string, callback?: () => void): Server;
    render(name: string, options?: object, callback?: (err: Error, html: string) => void): void;
    render(name: string, callback: (err: Error, html: string) => void): void;
    locals: Locals & Express.Locals;
    mountpath: string | string[];
    settings: any;
    router: string;
  }
  export interface Express extends Application {
    request: Request;
    response: Response;
  }

  // ------------------------------------------------------------------ built-in middleware
  interface BodyParserOptions {
    inflate?: boolean;
    limit?: number | string;
    type?: string | string[] | ((req: IncomingMessageLike) => any);
    verify?: (req: IncomingMessageLike, res: ServerResponseLike, buf: Uint8Array, encoding: string) => void;
  }
  export interface OptionsJson extends BodyParserOptions {
    reviver?: (key: string, value: any) => any;
    strict?: boolean;
  }
  export interface OptionsText extends BodyParserOptions {
    defaultCharset?: string;
  }
  export interface OptionsUrlencoded extends BodyParserOptions {
    extended?: boolean;
    parameterLimit?: number;
  }
  export interface ServeStaticOptions {
    dotfiles?: 'allow' | 'deny' | 'ignore';
    etag?: boolean;
    extensions?: string[] | false;
    fallthrough?: boolean;
    immutable?: boolean;
    index?: boolean | string | string[];
    lastModified?: boolean;
    maxAge?: number | string;
    redirect?: boolean;
    setHeaders?: (res: Response, path: string, stat: any) => any;
  }

  interface e {
    (): Express;
    json(options?: OptionsJson): RequestHandler;
    urlencoded(options?: OptionsUrlencoded): RequestHandler;
    text(options?: OptionsText): RequestHandler;
    raw(options?: BodyParserOptions): RequestHandler;
    static(root: string, options?: ServeStaticOptions): RequestHandler;
    query(options: any): RequestHandler;
    Router(options?: RouterOptions): Router;
    application: Application;
    request: Request;
    response: Response;
    default: e;
  }
  const e: e;
  export default e;
  export function json(options?: OptionsJson): RequestHandler;
  export function urlencoded(options?: OptionsUrlencoded): RequestHandler;
  export function text(options?: OptionsText): RequestHandler;
  export function raw(options?: BodyParserOptions): RequestHandler;
  export function Router(options?: RouterOptions): Router;
  export { e as static };
}

// ====================================================================== cors
declare module 'cors' {
  import { RequestHandler } from 'express';
  interface CorsRequest {
    method?: string;
    headers: { [name: string]: string | string[] | undefined };
  }
  export interface CorsOptions {
    origin?: boolean | string | RegExp | Array<string | RegExp> | ((requestOrigin: string | undefined, callback: (err: Error | null, origin?: boolean | string | RegExp | Array<boolean | string | RegExp>) => void) => void);
    methods?: string | string[];
    allowedHeaders?: string | string[];
    exposedHeaders?: string | string[];
    credentials?: boolean;
    maxAge?: number;
    preflightContinue?: boolean;
    optionsSuccessStatus?: number;
  }
  export interface CorsOptionsDelegate<T = CorsRequest> {
    (req: T, callback: (err: Error | null, options?: CorsOptions) => void): void;
  }
  function cors(options?: CorsOptions | CorsOptionsDelegate): RequestHandler;
  export default cors;
}

// ====================================================================== morgan
declare module 'morgan' {
  import { Request, Response, RequestHandler } from 'express';
  export type FormatFn = (tokens: TokenIndexer, req: Request, res: Response) => string | undefined | null;
  export interface TokenIndexer {
    [tokenName: string]: (req: Request, res: Response, arg?: string | number | boolean) => string | undefined;
  }
  export interface StreamOptions {
    write(str: string): void;
  }
  export interface Options {
    immediate?: boolean;
    skip?: (req: Request, res: Response) => boolean;
    stream?: StreamOptions;
  }
  interface Morgan {
    (format: 'combined' | 'common' | 'dev' | 'short' | 'tiny' | string | FormatFn, options?: Options): RequestHandler;
    token(name: string, callback: (req: Request, res: Response, arg?: string | number | boolean) => string | undefined): Morgan;
    format(name: string, fmt: string | FormatFn): Morgan;
    compile(format: string): FormatFn;
  }
  const morgan: Morgan;
  export default morgan;
}

// ====================================================================== helmet
declare module 'helmet' {
  import { RequestHandler } from 'express';
  export interface HelmetOptions {
    contentSecurityPolicy?: boolean | { useDefaults?: boolean; directives?: Record<string, string | string[] | boolean>; reportOnly?: boolean };
    crossOriginEmbedderPolicy?: boolean | { policy?: string };
    crossOriginOpenerPolicy?: boolean | { policy?: string };
    crossOriginResourcePolicy?: boolean | { policy?: string };
    originAgentCluster?: boolean;
    referrerPolicy?: boolean | { policy?: string | string[] };
    strictTransportSecurity?: boolean | { maxAge?: number; includeSubDomains?: boolean; preload?: boolean };
    xContentTypeOptions?: boolean;
    xDnsPrefetchControl?: boolean | { allow?: boolean };
    xDownloadOptions?: boolean;
    xFrameOptions?: boolean | { action?: 'deny' | 'sameorigin' };
    xPermittedCrossDomainPolicies?: boolean | { permittedPolicies?: string };
    xPoweredBy?: boolean;
    xXssProtection?: boolean;
  }
  function helmet(options?: HelmetOptions): RequestHandler;
  export default helmet;
}

// ====================================================================== cookie-parser
declare module 'cookie-parser' {
  import { RequestHandler } from 'express';
  function cookieParser(secret?: string | string[], options?: { decode?(val: string): string }): RequestHandler;
  namespace cookieParser {
    function JSONCookie(str: string): object | undefined;
    function JSONCookies(obj: Record<string, string>): Record<string, any>;
    function signedCookie(str: string, secret: string | string[]): string | false | undefined;
    function signedCookies(obj: Record<string, string>, secret: string | string[]): Record<string, string | false>;
  }
  export = cookieParser;
}

// ====================================================================== body-parser
declare module 'body-parser' {
  import { RequestHandler, OptionsJson, OptionsText, OptionsUrlencoded } from 'express';
  interface BodyParser {
    (options?: OptionsJson & OptionsUrlencoded): RequestHandler;
    json(options?: OptionsJson): RequestHandler;
    urlencoded(options?: OptionsUrlencoded): RequestHandler;
    text(options?: OptionsText): RequestHandler;
    raw(options?: OptionsText): RequestHandler;
  }
  const bodyParser: BodyParser;
  export = bodyParser;
}

// ====================================================================== express-rate-limit
declare module 'express-rate-limit' {
  import { Request, Response, NextFunction, RequestHandler } from 'express';
  export interface RateLimitInfo {
    limit: number;
    used: number;
    remaining: number;
    resetTime: Date | undefined;
  }
  export interface Store {
    init?(options: Options): void;
    increment(key: string): Promise<{ totalHits: number; resetTime: Date | undefined }> | { totalHits: number; resetTime: Date | undefined };
    decrement(key: string): Promise<void> | void;
    resetKey(key: string): Promise<void> | void;
    resetAll?(): Promise<void> | void;
  }
  export interface Options {
    windowMs: number;
    limit: number | ((req: Request, res: Response) => number | Promise<number>);
    max: number | ((req: Request, res: Response) => number | Promise<number>);
    message: any;
    statusCode: number;
    legacyHeaders: boolean;
    standardHeaders: boolean | 'draft-6' | 'draft-7';
    keyGenerator: (req: Request, res: Response) => string | Promise<string>;
    handler: (req: Request, res: Response, next: NextFunction, optionsUsed: Options) => void;
    skip: (req: Request, res: Response) => boolean | Promise<boolean>;
    skipFailedRequests: boolean;
    skipSuccessfulRequests: boolean;
    requestWasSuccessful: (req: Request, res: Response) => boolean | Promise<boolean>;
    store: Store;
    requestPropertyName: string;
  }
  export class MemoryStore implements Store {
    init(options: Options): void;
    increment(key: string): { totalHits: number; resetTime: Date };
    decrement(key: string): void;
    resetKey(key: string): void;
    resetAll(): void;
  }
  export function rateLimit(options?: Partial<Options>): RequestHandler & { resetKey(key: string): void };
  export default rateLimit;
}

// ====================================================================== jsonwebtoken
declare module 'jsonwebtoken' {
  export type Algorithm = 'HS256' | 'HS384' | 'HS512' | 'RS256' | 'RS384' | 'RS512' | 'ES256' | 'ES384' | 'ES512' | 'PS256' | 'PS384' | 'PS512' | 'none';
  export type Secret = string | Uint8Array | { key: string | Uint8Array; passphrase: string };
  export interface JwtHeader {
    alg: string | Algorithm;
    typ?: string;
    kid?: string;
  }
  export interface JwtPayload {
    [key: string]: any;
    iss?: string;
    sub?: string;
    aud?: string | string[];
    exp?: number;
    nbf?: number;
    iat?: number;
    jti?: string;
  }
  export interface Jwt {
    header: JwtHeader;
    payload: JwtPayload | string;
    signature: string;
  }
  export interface SignOptions {
    algorithm?: Algorithm;
    keyid?: string;
    expiresIn?: string | number;
    notBefore?: string | number;
    audience?: string | string[];
    subject?: string;
    issuer?: string;
    jwtid?: string;
    noTimestamp?: boolean;
    header?: JwtHeader;
  }
  export interface VerifyOptions {
    algorithms?: Algorithm[];
    audience?: string | RegExp | Array<string | RegExp>;
    clockTimestamp?: number;
    clockTolerance?: number;
    complete?: boolean;
    issuer?: string | string[];
    ignoreExpiration?: boolean;
    ignoreNotBefore?: boolean;
    jwtid?: string;
    maxAge?: string | number;
    subject?: string;
  }
  export interface DecodeOptions {
    complete?: boolean;
    json?: boolean;
  }
  export class JsonWebTokenError extends Error {
    inner: Error;
    constructor(message: string, error?: Error);
  }
  export class TokenExpiredError extends JsonWebTokenError {
    expiredAt: Date;
    constructor(message: string, expiredAt: Date);
  }
  export class NotBeforeError extends JsonWebTokenError {
    date: Date;
    constructor(message: string, date: Date);
  }
  export type SignCallback = (err: Error | null, encoded?: string) => void;
  export type VerifyCallback<T = JwtPayload | string> = (err: JsonWebTokenError | null, decoded?: T) => void;
  export function sign(payload: string | object | Uint8Array, secretOrPrivateKey: Secret, options?: SignOptions): string;
  export function sign(payload: string | object | Uint8Array, secretOrPrivateKey: Secret, callback: SignCallback): void;
  export function sign(payload: string | object | Uint8Array, secretOrPrivateKey: Secret, options: SignOptions, callback: SignCallback): void;
  export function verify(token: string, secretOrPublicKey: Secret, options: VerifyOptions & { complete: true }): Jwt;
  export function verify(token: string, secretOrPublicKey: Secret, options?: VerifyOptions & { complete?: false }): JwtPayload | string;
  export function verify(token: string, secretOrPublicKey: Secret, callback?: VerifyCallback): void;
  export function verify(token: string, secretOrPublicKey: Secret, options: VerifyOptions, callback?: VerifyCallback): void;
  export function decode(token: string, options: DecodeOptions & { complete: true }): null | Jwt;
  export function decode(token: string, options?: DecodeOptions): null | JwtPayload | string;
}

// ====================================================================== bcryptjs / bcrypt
declare module 'bcryptjs' {
  export function genSaltSync(rounds?: number): string;
  export function genSalt(rounds?: number): Promise<string>;
  export function genSalt(callback: (err: Error | null, salt?: string) => void): void;
  export function genSalt(rounds: number, callback: (err: Error | null, salt?: string) => void): void;
  export function hashSync(data: string, saltOrRounds?: string | number): string;
  export function hash(data: string, saltOrRounds: string | number): Promise<string>;
  export function hash(data: string, saltOrRounds: string | number, callback: (err: Error | null, hash?: string) => void): void;
  export function compareSync(data: string, encrypted: string): boolean;
  export function compare(data: string, encrypted: string): Promise<boolean>;
  export function compare(data: string, encrypted: string, callback: (err: Error | null, same?: boolean) => void): void;
  export function getRounds(encrypted: string): number;
  export function getSalt(encrypted: string): string;
  export function truncates(data: string): boolean;
  const bcryptjs: {
    genSaltSync: typeof genSaltSync;
    genSalt: typeof genSalt;
    hashSync: typeof hashSync;
    hash: typeof hash;
    compareSync: typeof compareSync;
    compare: typeof compare;
    getRounds: typeof getRounds;
    getSalt: typeof getSalt;
    truncates: typeof truncates;
  };
  export default bcryptjs;
}
declare module 'bcrypt' {
  export function genSaltSync(rounds?: number, minor?: 'a' | 'b'): string;
  export function genSalt(rounds?: number, minor?: 'a' | 'b'): Promise<string>;
  export function hashSync(data: string | Uint8Array, saltOrRounds: string | number): string;
  export function hash(data: string | Uint8Array, saltOrRounds: string | number): Promise<string>;
  export function hash(data: string | Uint8Array, saltOrRounds: string | number, callback: (err: Error | undefined, hash: string) => void): void;
  export function compareSync(data: string | Uint8Array, encrypted: string): boolean;
  export function compare(data: string | Uint8Array, encrypted: string): Promise<boolean>;
  export function compare(data: string | Uint8Array, encrypted: string, callback: (err: Error | undefined, same: boolean) => void): void;
  export function getRounds(encrypted: string): number;
  const bcrypt: {
    genSaltSync: typeof genSaltSync;
    genSalt: typeof genSalt;
    hashSync: typeof hashSync;
    hash: typeof hash;
    compareSync: typeof compareSync;
    compare: typeof compare;
    getRounds: typeof getRounds;
  };
  export default bcrypt;
}

// ====================================================================== dotenv
declare module 'dotenv' {
  export interface DotenvConfigOptions {
    path?: string;
    encoding?: string;
    debug?: boolean;
    override?: boolean;
    processEnv?: Record<string, string | undefined>;
  }
  export interface DotenvConfigOutput {
    error?: Error;
    parsed?: Record<string, string>;
  }
  export function config(options?: DotenvConfigOptions): DotenvConfigOutput;
  export function parse(src: string | Uint8Array): Record<string, string>;
  const dotenv: { config: typeof config; parse: typeof parse };
  export default dotenv;
}
declare module 'dotenv/config' {
  const result: { parsed?: Record<string, string>; error?: Error };
  export = result;
}

// ====================================================================== uuid
declare module 'uuid' {
  export type UUIDTypes = string | Uint8Array;
  export function v1(): string;
  export function v4(options?: { random?: ArrayLike<number> }): string;
  export function v7(): string;
  export const v3: ((name: string | Uint8Array, namespace: UUIDTypes) => string) & { DNS: string; URL: string };
  export const v5: ((name: string | Uint8Array, namespace: UUIDTypes) => string) & { DNS: string; URL: string };
  export function validate(uuid: unknown): boolean;
  export function version(uuid: string): number;
  export function parse(uuid: string): Uint8Array;
  export function stringify(arr: ArrayLike<number>, offset?: number): string;
  export const NIL: string;
  export const MAX: string;
}

// ====================================================================== http-errors
declare module 'http-errors' {
  namespace createHttpError {
    interface HttpError extends Error {
      status: number;
      statusCode: number;
      expose: boolean;
      headers?: { [key: string]: string };
      [key: string]: any;
    }
    type HttpErrorConstructor = new (msg?: string) => HttpError;
    function isHttpError(error: unknown): error is HttpError;
    const HttpError: new (...args: any[]) => HttpError;
    const BadRequest: HttpErrorConstructor;
    const Unauthorized: HttpErrorConstructor;
    const Forbidden: HttpErrorConstructor;
    const NotFound: HttpErrorConstructor;
    const MethodNotAllowed: HttpErrorConstructor;
    const NotAcceptable: HttpErrorConstructor;
    const RequestTimeout: HttpErrorConstructor;
    const Conflict: HttpErrorConstructor;
    const Gone: HttpErrorConstructor;
    const PayloadTooLarge: HttpErrorConstructor;
    const UnsupportedMediaType: HttpErrorConstructor;
    const UnprocessableEntity: HttpErrorConstructor;
    const TooManyRequests: HttpErrorConstructor;
    const InternalServerError: HttpErrorConstructor;
    const NotImplemented: HttpErrorConstructor;
    const BadGateway: HttpErrorConstructor;
    const ServiceUnavailable: HttpErrorConstructor;
    const GatewayTimeout: HttpErrorConstructor;
  }
  function createHttpError(...args: Array<number | string | Error | { [key: string]: any }>): createHttpError.HttpError;
  export = createHttpError;
}

// ====================================================================== compression, method-override
declare module 'compression' {
  import { RequestHandler } from 'express';
  function compression(options?: { threshold?: number | string; level?: number; filter?: (req: any, res: any) => boolean }): RequestHandler;
  export default compression;
}
declare module 'method-override' {
  import { RequestHandler } from 'express';
  function methodOverride(getter?: string | ((req: any, res: any) => string | string[] | undefined), options?: { methods?: string[] | null }): RequestHandler;
  export default methodOverride;
}

// ====================================================================== express-validator
declare module 'express-validator' {
  import { RequestHandler, Request } from 'express';
  export interface FieldValidationError {
    type: 'field';
    value: any;
    msg: any;
    path: string;
    location: 'body' | 'cookies' | 'headers' | 'params' | 'query';
  }
  export interface AlternativeValidationError {
    type: 'alternative';
    msg: any;
    nestedErrors: FieldValidationError[];
  }
  export type ValidationError = FieldValidationError | AlternativeValidationError;
  export interface Meta {
    req: Request;
    location: string;
    path: string;
  }
  export interface Result<T = ValidationError> {
    isEmpty(): boolean;
    array(options?: { onlyFirstError?: boolean }): T[];
    mapped(): Record<string, T>;
    formatWith<U>(formatter: (error: ValidationError) => U): Result<U>;
    throw(): void;
  }
  export interface ValidationChain extends RequestHandler {
    run(req: Request): Promise<Result>;
    withMessage(message: any): this;
    bail(): this;
    not(): this;
    optional(options?: boolean | { values?: 'undefined' | 'null' | 'falsy'; nullable?: boolean; checkFalsy?: boolean }): this;
    if(condition: ValidationChain | ((value: any, meta: Meta) => any)): this;
    default(value: any): this;
    exists(options?: { checkNull?: boolean; checkFalsy?: boolean }): this;
    notEmpty(options?: { ignore_whitespace?: boolean }): this;
    custom(validator: (value: any, meta: Meta) => any): this;
    customSanitizer(sanitizer: (value: any, meta: Meta) => any): this;
    isString(): this;
    isObject(options?: { strict?: boolean }): this;
    isArray(options?: { min?: number; max?: number }): this;
    isIn(values: readonly any[]): this;
    isLength(options: { min?: number; max?: number }): this;
    isEmpty(options?: { ignore_whitespace?: boolean }): this;
    equals(comparison: string): this;
    isUUID(version?: number | 'all'): this;
    contains(seed: string): this;
    isAlpha(): this;
    isAlphanumeric(): this;
    isAscii(): this;
    isBase64(): this;
    isBoolean(): this;
    isByteLength(options: { min?: number; max?: number }): this;
    isCreditCard(): this;
    isDate(options?: object): this;
    isDecimal(options?: object): this;
    isEmail(options?: object): this;
    isFloat(options?: { min?: number; max?: number; gt?: number; lt?: number }): this;
    isHexColor(): this;
    isHexadecimal(): this;
    isInt(options?: { min?: number; max?: number; gt?: number; lt?: number; allow_leading_zeroes?: boolean }): this;
    isIP(version?: 4 | 6): this;
    isISO8601(options?: object): this;
    isJSON(): this;
    isJWT(): this;
    isLowercase(): this;
    isMobilePhone(locale?: string | string[], options?: object): this;
    isNumeric(options?: object): this;
    isPort(): this;
    isStrongPassword(options?: object): this;
    isUppercase(): this;
    isURL(options?: object): this;
    matches(pattern: RegExp | string, modifiers?: string): this;
    isAfter(date?: string): this;
    isBefore(date?: string): this;
    isWhitelisted(chars: string | string[]): this;
    trim(chars?: string): this;
    ltrim(chars?: string): this;
    rtrim(chars?: string): this;
    escape(): this;
    unescape(): this;
    normalizeEmail(options?: object): this;
    stripLow(keepNewLines?: boolean): this;
    blacklist(chars: string): this;
    whitelist(chars: string): this;
    toInt(radix?: number): this;
    toFloat(): this;
    toBoolean(strict?: boolean): this;
    toDate(): this;
    toLowerCase(): this;
    toUpperCase(): this;
    replace(valueOrRegexp: string | RegExp, newValue: string): this;
    in(locations: Array<'body' | 'cookies' | 'headers' | 'params' | 'query'>): this;
  }
  type Field = string | string[];
  export function body(fields?: Field, message?: any): ValidationChain;
  export function param(fields?: Field, message?: any): ValidationChain;
  export function query(fields?: Field, message?: any): ValidationChain;
  export function cookie(fields?: Field, message?: any): ValidationChain;
  export function header(fields?: Field, message?: any): ValidationChain;
  export function check(fields?: Field, message?: any): ValidationChain;
  export function buildCheckFunction(locations: Array<'body' | 'cookies' | 'headers' | 'params' | 'query'>): (fields?: Field, message?: any) => ValidationChain;
  export function validationResult(req: Request): Result;
  export function matchedData(req: Request, options?: { onlyValidData?: boolean; includeOptionals?: boolean; locations?: string[] }): Record<string, any>;
  export function checkSchema(schema: Record<string, any>, defaultLocations?: string[]): RequestHandler & { run(req: Request): Promise<Result> };
  export function oneOf(chains: Array<ValidationChain | ValidationChain[]>, options?: { message?: any }): RequestHandler;
}

// ====================================================================== express-session
declare module 'express-session' {
  import { RequestHandler, Request } from 'express';
  export interface CookieOptions {
    maxAge?: number;
    signed?: boolean;
    expires?: Date;
    httpOnly?: boolean;
    path?: string;
    domain?: string;
    secure?: boolean | 'auto';
    sameSite?: boolean | 'lax' | 'strict' | 'none';
  }
  export interface Cookie extends CookieOptions {
    originalMaxAge: number | null;
    maxAge: number;
  }
  // Add your own fields with `declare module 'express-session' { interface SessionData { cart: string[] } }`.
  export interface SessionData {
    cookie: Cookie;
    [key: string]: any;
  }
  export class Session {
    id: string;
    cookie: Cookie;
    req: Request;
    regenerate(callback: (err?: any) => void): this;
    destroy(callback: (err?: any) => void): this;
    reload(callback: (err?: any) => void): this;
    resetMaxAge(): this;
    save(callback?: (err?: any) => void): this;
    touch(): this;
  }
  export class Store {
    regenerate(req: Request, fn: (err?: any) => any): void;
    load(sid: string, fn: (err: any, session?: SessionData | null) => any): void;
    get(sid: string, callback: (err: any, session?: SessionData | null) => void): void;
    set(sid: string, session: SessionData, callback?: (err?: any) => void): void;
    destroy(sid: string, callback?: (err?: any) => void): void;
  }
  export class MemoryStore extends Store {
    sessions: Record<string, string>;
    all(callback: (err: any, obj?: Record<string, SessionData>) => void): void;
    clear(callback?: (err?: any) => void): void;
    length(callback: (err: any, length?: number) => void): void;
    touch(sid: string, session: SessionData, callback?: () => void): void;
  }
  export interface SessionOptions {
    secret: string | string[];
    name?: string;
    store?: Store;
    cookie?: CookieOptions;
    genid?: (req: Request) => string;
    rolling?: boolean;
    resave?: boolean;
    saveUninitialized?: boolean;
    unset?: 'destroy' | 'keep';
  }
  function session(options: SessionOptions): RequestHandler;
  export default session;
}

// ====================================================================== ejs
declare module 'ejs' {
  export function render(template: string, data?: object, options?: object): string;
  export function renderFile(path: string, data?: object, options?: object): Promise<string>;
  export function renderFile(path: string, data: object, options: object, cb: (err: Error | null, str?: string) => void): void;
  export function compile(template: string, options?: object): (data?: object) => string;
  export function escapeXML(markup: unknown): string;
  export function __express(path: string, options: object, cb: (err: Error | null, str?: string) => void): void;
}

// ====================================================================== supertest
declare module 'supertest' {
  export interface Response {
    status: number;
    statusCode: number;
    statusText: string;
    headers: Record<string, string>;
    header: Record<string, string>;
    body: any;
    text: string;
    type: string;
    charset: string;
    ok: boolean;
    info: boolean;
    redirect: boolean;
    clientError: boolean;
    serverError: boolean;
    error: false | Error;
    notFound: boolean;
    badRequest: boolean;
    unauthorized: boolean;
    forbidden: boolean;
    get(header: string): string | undefined;
  }
  export interface Test extends PromiseLike<Response> {
    set(field: string, val: string | number): this;
    set(fields: Record<string, string | number>): this;
    send(data?: string | object): this;
    query(val: object | string): this;
    type(type: string): this;
    accept(type: string): this;
    auth(user: string, pass?: string, options?: { type: 'basic' | 'bearer' }): this;
    field(name: string, val: string | number): this;
    expect(status: number, callback?: (err: Error, res: Response) => void): this;
    expect(status: number, body: any, callback?: (err: Error, res: Response) => void): this;
    expect(checker: (res: Response) => any, callback?: (err: Error, res: Response) => void): this;
    expect(body: string | RegExp | object, callback?: (err: Error, res: Response) => void): this;
    expect(field: string, val: string | RegExp, callback?: (err: Error, res: Response) => void): this;
    end(callback?: (err: any, res: Response) => void): this;
    catch<T = never>(onrejected?: (reason: any) => T | PromiseLike<T>): Promise<Response | T>;
  }
  export interface SuperTest {
    get(url: string): Test;
    post(url: string): Test;
    put(url: string): Test;
    patch(url: string): Test;
    delete(url: string): Test;
    del(url: string): Test;
    head(url: string): Test;
    options(url: string): Test;
  }
  export interface Agent extends SuperTest {
    set(field: string, val: string): this;
  }
  interface ServerLike {
    listen(...args: any[]): any;
    address(): any;
  }
  type App = ((req: any, res: any, next?: any) => void) | ServerLike | string;
  function request(app: App): SuperTest;
  namespace request {
    function agent(app?: App): Agent;
  }
  export default request;
}
