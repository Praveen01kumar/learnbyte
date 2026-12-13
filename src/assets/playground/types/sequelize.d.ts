// Ambient typings for the in-browser Sequelize v6 emulation used by the playground.
// They cover the common surface of Sequelize v6; they are not a copy of the real typings.
declare module 'sequelize' {
  // ------------------------------------------------------------------ helpers
  export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
  export type MakeNullishOptional<T extends object> = T extends any ? Optional<T, NullishPropertiesOf<T>> : never;
  type NullishPropertiesOf<T> = {
    [P in keyof T]-?: undefined extends T[P] ? P : null extends T[P] ? P : never;
  }[keyof T];

  const CreationAttributeBrand: unique symbol;
  const NonAttributeBrand: unique symbol;
  const ForeignKeyBrand: unique symbol;

  /** Marks an attribute that does not have to be passed to create(). */
  export type CreationOptional<T> = T extends null | undefined ? T : T & { [CreationAttributeBrand]?: true };
  /** Marks a class member that is not a column (getters, included associations). */
  export type NonAttribute<T> = T extends null | undefined ? T : T & { [NonAttributeBrand]?: true };
  /** Marks a foreign key column added by an association. */
  export type ForeignKey<T> = T extends null | undefined ? T : T & { [ForeignKeyBrand]?: true };

  type IsBranded<T, Brand extends symbol> = Brand extends keyof NonNullable<T> ? true : false;
  type AttributeKeyOf<M, Key extends keyof M, Omitted> = Key extends keyof Model
    ? never
    : Key extends Omitted
      ? never
      : M[Key] extends (...args: any[]) => any
        ? never
        : IsBranded<M[Key], typeof NonAttributeBrand> extends true
          ? never
          : Key;

  export type InferAttributes<M extends Model, Options extends { omit?: keyof M } = { omit: never }> = {
    [Key in keyof M as AttributeKeyOf<M, Key, Options['omit']>]: M[Key];
  };

  export type InferCreationAttributes<M extends Model, Options extends { omit?: keyof M } = { omit: never }> = {
    [Key in keyof M as AttributeKeyOf<M, Key, Options['omit']>]: IsBranded<M[Key], typeof CreationAttributeBrand> extends true ? M[Key] | undefined : M[Key];
  };

  export type WhereValue<T = any> = T | null | WhereOperators<T> | Fn | Col | Literal | Where;
  export type AllowArray<T> = T | T[];
  export type OrderItem = string | Fn | Col | Literal | Array<string | number | Fn | Col | Literal | ModelStatic<any> | { model: ModelStatic<any>; as?: string }>;
  export type Order = string | Fn | Col | Literal | OrderItem[];

  // ------------------------------------------------------------------ operators
  export interface OpTypes {
    readonly eq: unique symbol;
    readonly ne: unique symbol;
    readonly gte: unique symbol;
    readonly gt: unique symbol;
    readonly lte: unique symbol;
    readonly lt: unique symbol;
    readonly not: unique symbol;
    readonly is: unique symbol;
    readonly in: unique symbol;
    readonly notIn: unique symbol;
    readonly like: unique symbol;
    readonly notLike: unique symbol;
    readonly iLike: unique symbol;
    readonly notILike: unique symbol;
    readonly startsWith: unique symbol;
    readonly endsWith: unique symbol;
    readonly substring: unique symbol;
    readonly regexp: unique symbol;
    readonly notRegexp: unique symbol;
    readonly iRegexp: unique symbol;
    readonly notIRegexp: unique symbol;
    readonly between: unique symbol;
    readonly notBetween: unique symbol;
    readonly overlap: unique symbol;
    readonly contains: unique symbol;
    readonly contained: unique symbol;
    readonly adjacent: unique symbol;
    readonly strictLeft: unique symbol;
    readonly strictRight: unique symbol;
    readonly noExtendRight: unique symbol;
    readonly noExtendLeft: unique symbol;
    readonly and: unique symbol;
    readonly or: unique symbol;
    readonly any: unique symbol;
    readonly all: unique symbol;
    readonly values: unique symbol;
    readonly col: unique symbol;
    readonly placeholder: unique symbol;
    readonly join: unique symbol;
    readonly match: unique symbol;
  }
  export const Op: OpTypes;

  export interface WhereOperators<T = any> {
    [Op.eq]?: T | null | Literal | Col | Fn;
    [Op.ne]?: T | null | Literal | Col | Fn;
    [Op.is]?: null | boolean | Literal;
    [Op.not]?: boolean | T | null | Literal | WhereOperators<T>;
    [Op.gte]?: T | Literal | Col | Fn | Date;
    [Op.gt]?: T | Literal | Col | Fn | Date;
    [Op.lte]?: T | Literal | Col | Fn | Date;
    [Op.lt]?: T | Literal | Col | Fn | Date;
    [Op.between]?: [T, T] | [Date, Date] | Literal;
    [Op.notBetween]?: [T, T] | [Date, Date] | Literal;
    [Op.in]?: ReadonlyArray<T> | Literal;
    [Op.notIn]?: ReadonlyArray<T> | Literal;
    [Op.like]?: string | Literal;
    [Op.notLike]?: string | Literal;
    [Op.iLike]?: string | Literal;
    [Op.notILike]?: string | Literal;
    [Op.startsWith]?: string;
    [Op.endsWith]?: string;
    [Op.substring]?: string;
    [Op.regexp]?: string;
    [Op.notRegexp]?: string;
    [Op.iRegexp]?: string;
    [Op.notIRegexp]?: string;
    [Op.overlap]?: ReadonlyArray<unknown>;
    [Op.contains]?: ReadonlyArray<unknown> | unknown;
    [Op.contained]?: ReadonlyArray<unknown>;
    [Op.col]?: string;
    [Op.any]?: ReadonlyArray<unknown> | Literal;
    [Op.all]?: ReadonlyArray<unknown> | Literal;
  }

  export type WhereAttributeHash<TAttributes = any> = {
    [AttributeName in keyof TAttributes]?: WhereValue<TAttributes[AttributeName]> | WhereOperators<TAttributes[AttributeName]>;
  } & {
    [key: string]: unknown;
  };
  export interface AndOperator<TAttributes = any> {
    [Op.and]: WhereOptions<TAttributes> | ReadonlyArray<WhereOptions<TAttributes>>;
  }
  export interface OrOperator<TAttributes = any> {
    [Op.or]: WhereOptions<TAttributes> | ReadonlyArray<WhereOptions<TAttributes>>;
  }
  export interface NotOperator<TAttributes = any> {
    [Op.not]: WhereOptions<TAttributes>;
  }
  export type WhereOptions<TAttributes = any> =
    | WhereAttributeHash<TAttributes>
    | AndOperator<TAttributes>
    | OrOperator<TAttributes>
    | NotOperator<TAttributes>
    | Literal
    | Fn
    | Where
    | Json
    | ReadonlyArray<unknown>;

  // ------------------------------------------------------------------ SQL helpers
  export class SequelizeMethod {}
  export class Fn extends SequelizeMethod {
    constructor(fn: string, args: unknown[]);
    readonly fn: string;
    readonly args: unknown[];
  }
  export class Col extends SequelizeMethod {
    constructor(col: string);
    readonly col: string;
  }
  export class Literal extends SequelizeMethod {
    constructor(val: unknown);
    readonly val: unknown;
  }
  export class Cast extends SequelizeMethod {
    constructor(val: unknown, type: string);
  }
  export class Json extends SequelizeMethod {
    constructor(conditionsOrPath: string | object, value?: string | number | boolean);
  }
  export class Where extends SequelizeMethod {
    constructor(attr: object, comparator: string | symbol, logic: unknown);
    constructor(attr: object, logic: unknown);
  }
  export function fn(fn: string, ...args: unknown[]): Fn;
  export function col(col: string): Col;
  export function cast(val: unknown, type: string): Cast;
  export function literal(val: string): Literal;
  export function and(...args: WhereOptions[]): AndOperator;
  export function or(...args: WhereOptions[]): OrOperator;
  export function json(conditionsOrPath: string | object, value?: string | number | boolean): Json;
  export function where(attr: unknown, comparator: unknown, logic?: unknown): Where;

  // ------------------------------------------------------------------ DataTypes
  export interface AbstractDataType {
    key: string;
    toSql(): string;
  }
  export interface StringDataTypeOptions { length?: number; binary?: boolean }
  export interface StringDataType extends AbstractDataType { readonly BINARY: StringDataType; }
  export interface StringDataTypeConstructor {
    new (length?: number | StringDataTypeOptions): StringDataType;
    (length?: number | StringDataTypeOptions): StringDataType;
    readonly BINARY: StringDataType;
  }
  export interface NumberDataType extends AbstractDataType {
    readonly UNSIGNED: this;
    readonly ZEROFILL: this;
  }
  export interface NumberDataTypeConstructor {
    new (options?: number | { length?: number; zerofill?: boolean; decimals?: number; precision?: number; scale?: number; unsigned?: boolean }): NumberDataType;
    (options?: number | { length?: number; zerofill?: boolean; decimals?: number; precision?: number; scale?: number; unsigned?: boolean }): NumberDataType;
    readonly UNSIGNED: NumberDataType;
    readonly ZEROFILL: NumberDataType;
  }
  export interface DecimalDataTypeConstructor {
    new (precision?: number | { precision?: number; scale?: number }, scale?: number): NumberDataType;
    (precision?: number | { precision?: number; scale?: number }, scale?: number): NumberDataType;
    readonly UNSIGNED: NumberDataType;
    readonly ZEROFILL: NumberDataType;
  }
  export interface SimpleDataTypeConstructor {
    new (): AbstractDataType;
    (): AbstractDataType;
  }
  export interface LengthDataTypeConstructor {
    new (length?: number): AbstractDataType;
    (length?: number): AbstractDataType;
  }
  export interface DateDataTypeConstructor {
    new (length?: number): AbstractDataType;
    (length?: number): AbstractDataType;
  }
  export interface EnumDataTypeConstructor {
    new <T extends string>(...values: T[]): AbstractDataType;
    new <T extends string>(options: { values: T[] }): AbstractDataType;
    <T extends string>(...values: T[]): AbstractDataType;
    <T extends string>(options: { values: T[] }): AbstractDataType;
  }
  export interface ArrayDataTypeConstructor {
    new (type: DataType): AbstractDataType;
    (type: DataType): AbstractDataType;
    is(obj: unknown, type: unknown): boolean;
  }
  export interface VirtualDataTypeConstructor {
    new (returnType?: DataType, fields?: string[]): AbstractDataType;
    (returnType?: DataType, fields?: string[]): AbstractDataType;
  }

  export type DataType =
    | string
    | AbstractDataType
    | StringDataTypeConstructor
    | NumberDataTypeConstructor
    | DecimalDataTypeConstructor
    | SimpleDataTypeConstructor
    | LengthDataTypeConstructor
    | DateDataTypeConstructor
    | EnumDataTypeConstructor
    | ArrayDataTypeConstructor
    | VirtualDataTypeConstructor;

  export interface DataTypesStatic {
    ABSTRACT: unknown;
    STRING: StringDataTypeConstructor;
    CHAR: StringDataTypeConstructor;
    TEXT: LengthDataTypeConstructor;
    CITEXT: SimpleDataTypeConstructor;
    INTEGER: NumberDataTypeConstructor;
    BIGINT: NumberDataTypeConstructor;
    SMALLINT: NumberDataTypeConstructor;
    TINYINT: NumberDataTypeConstructor;
    MEDIUMINT: NumberDataTypeConstructor;
    FLOAT: NumberDataTypeConstructor;
    REAL: NumberDataTypeConstructor;
    DOUBLE: NumberDataTypeConstructor;
    'DOUBLE PRECISION': NumberDataTypeConstructor;
    DECIMAL: DecimalDataTypeConstructor;
    BOOLEAN: SimpleDataTypeConstructor;
    DATE: DateDataTypeConstructor;
    DATEONLY: SimpleDataTypeConstructor;
    TIME: SimpleDataTypeConstructor;
    NOW: SimpleDataTypeConstructor;
    UUID: SimpleDataTypeConstructor;
    UUIDV1: SimpleDataTypeConstructor;
    UUIDV4: SimpleDataTypeConstructor;
    JSON: SimpleDataTypeConstructor;
    JSONB: SimpleDataTypeConstructor;
    BLOB: LengthDataTypeConstructor;
    INET: SimpleDataTypeConstructor;
    GEOMETRY: SimpleDataTypeConstructor;
    ENUM: EnumDataTypeConstructor;
    ARRAY: ArrayDataTypeConstructor;
    VIRTUAL: VirtualDataTypeConstructor;
  }
  export const DataTypes: DataTypesStatic;

  // ------------------------------------------------------------------ errors
  export class BaseError extends Error {
    name: string;
    cause?: Error;
    sql?: string;
    parameters?: unknown;
    original?: Error;
    parent?: Error;
  }
  export class ValidationErrorItem {
    constructor(message?: string, type?: string, path?: string, value?: unknown, instance?: Model, validatorKey?: string, fnName?: string, fnArgs?: unknown[]);
    message: string;
    type: string | null;
    path: string | null;
    value: unknown;
    origin: string | null;
    instance: Model | null;
    validatorKey: string | null;
    validatorName: string | null;
    validatorArgs: unknown[];
  }
  export class ValidationError extends BaseError {
    constructor(message: string | null | undefined, errors?: ValidationErrorItem[]);
    readonly errors: ValidationErrorItem[];
    get(path: string): ValidationErrorItem[];
  }
  export class DatabaseError extends BaseError {
    constructor(parent: Error);
    readonly sql: string;
  }
  export class UniqueConstraintError extends ValidationError {
    constructor(options?: { message?: string; errors?: ValidationErrorItem[]; parent?: Error; fields?: Record<string, unknown> | string[]; original?: Error; sql?: string });
    readonly fields: Record<string, unknown> | string[];
    readonly parent: Error;
    readonly original: Error;
    readonly sql: string;
  }
  export class ForeignKeyConstraintError extends DatabaseError {
    constructor(options?: { message?: string; parent?: Error; table?: string; fields?: Record<string, unknown> | string[]; index?: string });
    readonly table: string;
    readonly fields: Record<string, unknown> | string[];
    readonly index: string;
  }
  export class ExclusionConstraintError extends DatabaseError {}
  export class UnknownConstraintError extends DatabaseError {}
  export class EmptyResultError extends BaseError {}
  export class InstanceError extends BaseError {}
  export class QueryError extends BaseError {}
  export class AssociationError extends BaseError {}
  export class EagerLoadingError extends BaseError {}
  export class OptimisticLockError extends BaseError {}
  export class SequelizeScopeError extends BaseError {}
  export class BulkRecordError extends BaseError {
    constructor(error: Error, record: Model);
    errors: Error;
    record: Model;
  }
  export class AggregateError extends Error {
    constructor(errors: Error[]);
    errors: Error[];
  }
  export class ConnectionError extends BaseError {
    constructor(parent: Error);
    parent: Error;
    original: Error;
  }
  export class ConnectionRefusedError extends ConnectionError {}
  export class AccessDeniedError extends ConnectionError {}
  export class HostNotFoundError extends ConnectionError {}
  export class HostNotReachableError extends ConnectionError {}
  export class InvalidConnectionError extends ConnectionError {}
  export class ConnectionTimedOutError extends ConnectionError {}
  export class TimeoutError extends DatabaseError {}

  // ------------------------------------------------------------------ query options
  export type Logging = boolean | ((sql: string, timing?: number) => void);

  export interface Logger {
    logging?: Logging;
  }
  export interface Transactionable {
    transaction?: Transaction | null;
  }
  export interface Hookable {
    hooks?: boolean;
  }
  export interface Poolable {
    useMaster?: boolean;
  }

  export type FindAttributeOptions =
    | Array<string | [string | Literal | Fn | Col, string]>
    | { exclude: string[]; include?: Array<string | [string | Literal | Fn | Col, string]> }
    | { exclude?: string[]; include: Array<string | [string | Literal | Fn | Col, string]> };

  export type GroupOption = string | Fn | Col | Array<string | Fn | Col>;

  export interface IncludeThroughOptions {
    where?: WhereOptions;
    attributes?: string[];
    as?: string;
    paranoid?: boolean;
  }
  export interface IncludeOptions extends Logger {
    model?: ModelStatic<any>;
    association?: string | Association;
    as?: string;
    where?: WhereOptions;
    or?: boolean;
    on?: WhereOptions;
    attributes?: FindAttributeOptions;
    required?: boolean;
    right?: boolean;
    separate?: boolean;
    limit?: number;
    through?: IncludeThroughOptions;
    include?: Includeable[];
    all?: boolean | 'all' | 'nested';
    nested?: boolean;
    paranoid?: boolean;
    duplicating?: boolean;
    order?: Order;
  }
  export type Includeable = ModelStatic<any> | Association | IncludeOptions | { all: true; nested?: true } | string;

  export interface Filterable<TAttributes = any> {
    where?: WhereOptions<TAttributes>;
  }
  export interface Projectable {
    attributes?: FindAttributeOptions;
  }
  export interface Paranoid {
    paranoid?: boolean;
  }
  export interface Searchable {
    limit?: number;
    offset?: number;
  }
  export interface Groupable {
    group?: GroupOption;
  }
  export interface Rawable {
    raw?: boolean;
  }
  export interface Lockable {
    lock?: boolean | 'UPDATE' | 'SHARE' | 'KEY SHARE' | 'NO KEY UPDATE' | { level: string; of: ModelStatic<any> };
    skipLocked?: boolean;
  }

  export interface FindOptions<TAttributes = any> extends Logger, Transactionable, Filterable<TAttributes>, Projectable, Paranoid, Searchable, Groupable, Rawable, Lockable {
    include?: Includeable | Includeable[];
    order?: Order;
    having?: WhereOptions<TAttributes>;
    nest?: boolean;
    plain?: boolean;
    subQuery?: boolean;
    distinct?: boolean;
    benchmark?: boolean;
    rejectOnEmpty?: boolean | Error;
    searchPath?: string;
    useMaster?: boolean;
    indexHints?: unknown[];
    groupedLimit?: unknown;
  }
  export interface NonNullFindOptions<TAttributes = any> extends FindOptions<TAttributes> {
    rejectOnEmpty: true | Error;
  }
  export interface FindOrCreateOptions<TAttributes = any, TCreationAttributes = TAttributes> extends FindOptions<TAttributes> {
    where: WhereOptions<TAttributes>;
    defaults?: TCreationAttributes;
  }
  export interface CountOptions<TAttributes = any> extends Logger, Transactionable, Filterable<TAttributes>, Projectable, Paranoid, Groupable {
    include?: Includeable | Includeable[];
    distinct?: boolean;
    col?: string;
  }
  export interface CountWithOptions<TAttributes = any> extends CountOptions<TAttributes> {
    group: GroupOption;
  }
  export interface FindAndCountOptions<TAttributes = any> extends CountOptions<TAttributes>, FindOptions<TAttributes> {}
  export interface AggregateOptions<T = unknown, TAttributes = any> extends Logger, Transactionable, Filterable<TAttributes>, Paranoid {
    dataType?: DataType | string;
    distinct?: boolean;
    plain?: boolean;
  }
  export interface BuildOptions {
    isNewRecord?: boolean;
    raw?: boolean;
    include?: Includeable | Includeable[];
  }
  export interface CreateOptions<TAttributes = any> extends BuildOptions, Logger, Transactionable, Hookable {
    fields?: Array<keyof TAttributes | string>;
    silent?: boolean;
    validate?: boolean;
    individualHooks?: boolean;
    ignoreDuplicates?: boolean;
    returning?: boolean | Array<keyof TAttributes | string>;
  }
  export interface BulkCreateOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    fields?: Array<keyof TAttributes | string>;
    validate?: boolean;
    individualHooks?: boolean;
    ignoreDuplicates?: boolean;
    updateOnDuplicate?: Array<keyof TAttributes | string>;
    returning?: boolean | Array<keyof TAttributes | string>;
    include?: Includeable | Includeable[];
  }
  export interface UpdateOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    where: WhereOptions<TAttributes>;
    fields?: Array<keyof TAttributes | string>;
    validate?: boolean;
    silent?: boolean;
    individualHooks?: boolean;
    returning?: boolean | Array<keyof TAttributes | string>;
    limit?: number;
    paranoid?: boolean;
  }
  export interface DestroyOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    where?: WhereOptions<TAttributes>;
    force?: boolean;
    truncate?: boolean;
    cascade?: boolean;
    limit?: number;
    individualHooks?: boolean;
  }
  export interface RestoreOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    where?: WhereOptions<TAttributes>;
    individualHooks?: boolean;
    limit?: number;
  }
  export interface UpsertOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    fields?: Array<keyof TAttributes | string>;
    validate?: boolean;
    returning?: boolean | Array<keyof TAttributes | string>;
    conflictFields?: string[];
  }
  export interface IncrementDecrementOptions<TAttributes = any> extends Logger, Transactionable, Filterable<TAttributes> {
    by?: number;
    silent?: boolean;
  }
  export interface IncrementDecrementOptionsWithBy<TAttributes = any> extends IncrementDecrementOptions<TAttributes> {
    by?: number;
  }
  export interface SaveOptions<TAttributes = any> extends Logger, Transactionable, Hookable {
    fields?: Array<keyof TAttributes | string>;
    silent?: boolean;
    validate?: boolean;
    returning?: boolean | Array<keyof TAttributes | string>;
  }
  export interface InstanceUpdateOptions<TAttributes = any> extends SaveOptions<TAttributes> {
    where?: WhereOptions<TAttributes>;
  }
  export interface InstanceDestroyOptions extends Logger, Transactionable, Hookable {
    force?: boolean;
  }
  export interface InstanceRestoreOptions extends Logger, Transactionable, Hookable {}
  export interface InstanceIncrementDecrementOptions<TAttributes = any> extends IncrementDecrementOptions<TAttributes> {}
  export interface SetOptions {
    raw?: boolean;
    reset?: boolean;
  }
  export interface ValidationOptions extends Hookable {
    skip?: string[];
  }
  export interface TruncateOptions<TAttributes = any> extends Logger, Transactionable, Filterable<TAttributes>, Hookable {
    cascade?: boolean;
    restartIdentity?: boolean;
    force?: boolean;
  }
  export interface SyncOptions extends Logger, Hookable {
    force?: boolean;
    match?: RegExp;
    alter?: boolean | { drop?: boolean };
    schema?: string;
  }
  export interface DropOptions extends Logger {
    cascade?: boolean;
  }
  export interface ModelValidateOptions {
    is?: string | ReadonlyArray<string | RegExp> | RegExp | { msg: string; args: string | ReadonlyArray<string | RegExp> | RegExp };
    not?: string | ReadonlyArray<string | RegExp> | RegExp | { msg: string; args: string | ReadonlyArray<string | RegExp> | RegExp };
    isEmail?: boolean | { msg: string };
    isUrl?: boolean | { msg: string };
    isIP?: boolean | { msg: string };
    isIPv4?: boolean | { msg: string };
    isIPv6?: boolean | { msg: string };
    isAlpha?: boolean | { msg: string };
    isAlphanumeric?: boolean | { msg: string };
    isNumeric?: boolean | { msg: string };
    isInt?: boolean | { msg: string };
    isFloat?: boolean | { msg: string };
    isDecimal?: boolean | { msg: string };
    isLowercase?: boolean | { msg: string };
    isUppercase?: boolean | { msg: string };
    notNull?: boolean | { msg: string };
    isNull?: boolean | { msg: string };
    notEmpty?: boolean | { msg: string };
    equals?: string | { msg: string };
    contains?: string | { msg: string };
    notIn?: ReadonlyArray<ReadonlyArray<string>> | { msg: string; args: ReadonlyArray<ReadonlyArray<string>> };
    isIn?: ReadonlyArray<ReadonlyArray<string>> | { msg: string; args: ReadonlyArray<ReadonlyArray<string>> };
    notContains?: string | ReadonlyArray<string> | { msg: string };
    len?: [number, number] | { msg: string; args: [number, number] };
    isUUID?: number | { msg: string; args: number };
    isDate?: boolean | { msg: string; args: boolean };
    isAfter?: string | { msg: string; args: string };
    isBefore?: string | { msg: string; args: string };
    max?: number | { msg: string; args: [number] };
    min?: number | { msg: string; args: [number] };
    isCreditCard?: boolean | { msg: string };
    [name: string]: unknown;
  }

  // ------------------------------------------------------------------ model definition
  export interface ColumnReference {
    model: string | ModelStatic<any> | { tableName: string; schema?: string };
    key?: string;
    deferrable?: unknown;
  }
  export type ReferentialAction = 'CASCADE' | 'RESTRICT' | 'SET DEFAULT' | 'SET NULL' | 'NO ACTION';

  export interface ModelAttributeColumnOptions<M extends Model = Model> {
    type: DataType;
    allowNull?: boolean;
    defaultValue?: unknown;
    unique?: boolean | string | { name: string; msg?: string };
    primaryKey?: boolean;
    autoIncrement?: boolean;
    autoIncrementIdentity?: boolean;
    field?: string;
    comment?: string;
    references?: string | ModelStatic<any> | ColumnReference;
    onUpdate?: ReferentialAction | string;
    onDelete?: ReferentialAction | string;
    index?: boolean | string | { name: string; unique?: boolean };
    validate?: ModelValidateOptions;
    values?: string[];
    get?(this: M): unknown;
    set?(this: M, val: unknown): void;
    [key: string]: unknown;
  }
  export type ModelAttributes<M extends Model = Model, TAttributes = any> = {
    [name in keyof TAttributes]: DataType | ModelAttributeColumnOptions<M>;
  };

  export interface IndexesOptions {
    name?: string;
    fields: Array<string | { name: string; length?: number; order?: 'ASC' | 'DESC'; collate?: string }>;
    unique?: boolean;
    using?: string;
    type?: string;
    where?: WhereOptions;
    concurrently?: boolean;
    parser?: string | null;
  }

  export interface ModelHooks<M extends Model = Model, TAttributes = any> {
    beforeValidate(instance: M, options: ValidationOptions): HookReturn;
    afterValidate(instance: M, options: ValidationOptions): HookReturn;
    validationFailed(instance: M, options: ValidationOptions, error: unknown): HookReturn;
    beforeCreate(attributes: M, options: CreateOptions<TAttributes>): HookReturn;
    afterCreate(attributes: M, options: CreateOptions<TAttributes>): HookReturn;
    beforeDestroy(instance: M, options: InstanceDestroyOptions): HookReturn;
    afterDestroy(instance: M, options: InstanceDestroyOptions): HookReturn;
    beforeRestore(instance: M, options: InstanceRestoreOptions): HookReturn;
    afterRestore(instance: M, options: InstanceRestoreOptions): HookReturn;
    beforeUpdate(instance: M, options: InstanceUpdateOptions<TAttributes>): HookReturn;
    afterUpdate(instance: M, options: InstanceUpdateOptions<TAttributes>): HookReturn;
    beforeUpsert(attributes: M, options: UpsertOptions<TAttributes>): HookReturn;
    afterUpsert(attributes: [M, boolean | null], options: UpsertOptions<TAttributes>): HookReturn;
    beforeSave(instance: M, options: InstanceUpdateOptions<TAttributes> | CreateOptions<TAttributes>): HookReturn;
    afterSave(instance: M, options: InstanceUpdateOptions<TAttributes> | CreateOptions<TAttributes>): HookReturn;
    beforeBulkCreate(instances: M[], options: BulkCreateOptions<TAttributes>): HookReturn;
    afterBulkCreate(instances: readonly M[], options: BulkCreateOptions<TAttributes>): HookReturn;
    beforeBulkDestroy(options: DestroyOptions<TAttributes>): HookReturn;
    afterBulkDestroy(options: DestroyOptions<TAttributes>): HookReturn;
    beforeBulkRestore(options: RestoreOptions<TAttributes>): HookReturn;
    afterBulkRestore(options: RestoreOptions<TAttributes>): HookReturn;
    beforeBulkUpdate(options: UpdateOptions<TAttributes>): HookReturn;
    afterBulkUpdate(options: UpdateOptions<TAttributes>): HookReturn;
    beforeFind(options: FindOptions<TAttributes>): HookReturn;
    beforeCount(options: CountOptions<TAttributes>): HookReturn;
    beforeFindAfterExpandIncludeAll(options: FindOptions<TAttributes>): HookReturn;
    beforeFindAfterOptions(options: FindOptions<TAttributes>): HookReturn;
    afterFind(instancesOrInstance: readonly M[] | M | null, options: FindOptions<TAttributes>): HookReturn;
    beforeSync(options: SyncOptions): HookReturn;
    afterSync(options: SyncOptions): HookReturn;
    beforeBulkSync(options: SyncOptions): HookReturn;
    afterBulkSync(options: SyncOptions): HookReturn;
  }
  export type HookReturn = Promise<void> | void;

  export interface ScopeOptions {
    method: [string, ...unknown[]] | string;
  }
  export type FindOptionsScope = FindOptions & { [key: string]: unknown };
  export type ModelScopeFn = (...args: any[]) => FindOptions;

  export interface ModelOptions<M extends Model = Model> {
    sequelize?: Sequelize;
    modelName?: string;
    tableName?: string;
    name?: { singular?: string; plural?: string };
    freezeTableName?: boolean;
    timestamps?: boolean;
    paranoid?: boolean;
    underscored?: boolean;
    createdAt?: string | boolean;
    updatedAt?: string | boolean;
    deletedAt?: string | boolean;
    omitNull?: boolean;
    schema?: string;
    engine?: string;
    charset?: string;
    comment?: string;
    collate?: string;
    version?: boolean | string;
    indexes?: IndexesOptions[];
    hooks?: Partial<ModelHooks<M>>;
    validate?: { [name: string]: (this: M) => void | Promise<void> };
    scopes?: { [name: string]: FindOptions | ModelScopeFn };
    defaultScope?: FindOptions;
    getterMethods?: { [name: string]: (this: M) => unknown };
    setterMethods?: { [name: string]: (this: M, value: any) => void };
    initialAutoIncrement?: number | string;
    [key: string]: unknown;
  }

  export type ModelStatic<M extends Model> = NonConstructor<typeof Model> & { new (): M; readonly name: string };
  type NonConstructor<T> = { [P in keyof T]: T[P] };
  export type ModelType<TModelAttributes extends {} = any, TCreationAttributes extends {} = TModelAttributes> = ModelStatic<Model<TModelAttributes, TCreationAttributes>>;
  export type ModelCtor<M extends Model> = ModelStatic<M>;
  export type Attributes<M extends Model> = M['_attributes'];
  export type CreationAttributes<M extends Model> = MakeNullishOptional<M['_creationAttributes']>;

  type Rows<M extends Model> = M[];
  export type CountResultItem = { [key: string]: unknown; count: number };

  // ------------------------------------------------------------------ Model
  export abstract class Model<TModelAttributes extends {} = any, TCreationAttributes extends {} = TModelAttributes> {
    /** Phantom members used only by the type system. */
    readonly _attributes: TModelAttributes;
    readonly _creationAttributes: TCreationAttributes;
    readonly dataValues: TModelAttributes;
    isNewRecord: boolean;
    static readonly sequelize: Sequelize;
    static readonly tableName: string;
    static readonly primaryKeyAttribute: string;
    static readonly primaryKeyAttributes: string[];
    static readonly rawAttributes: { [attribute: string]: ModelAttributeColumnOptions };
    static readonly options: ModelOptions;
    static readonly associations: { [key: string]: Association };
    static readonly tableAttributes: { [attribute: string]: ModelAttributeColumnOptions };

    constructor(values?: MakeNullishOptional<TCreationAttributes>, options?: BuildOptions);

    static init<MS extends ModelStatic<Model>, M extends InstanceType<MS>>(
      this: MS,
      attributes: ModelAttributes<M, Attributes<M>>,
      options: InitOptions<M>
    ): MS;
    static getTableName(): string | { tableName: string; schema: string; delimiter: string };
    static getAttributes<M extends Model>(this: ModelStatic<M>): { [K in keyof Attributes<M>]: ModelAttributeColumnOptions };
    static removeAttribute(attribute: string): void;
    static refreshAttributes(): void;
    static sync(options?: SyncOptions): Promise<Model>;
    static drop(options?: DropOptions): Promise<void>;
    static truncate<M extends Model>(this: ModelStatic<M>, options?: TruncateOptions<Attributes<M>>): Promise<void>;
    static describe(): Promise<object>;
    static scope<M extends Model>(this: ModelStatic<M>, ...scopes: Array<string | ScopeOptions | readonly (string | ScopeOptions)[] | WhereAttributeHash<Attributes<M>>>): ModelStatic<M>;
    static unscoped<M extends Model>(this: ModelStatic<M>): ModelStatic<M>;
    static addScope(name: string, scope: FindOptions | ModelScopeFn, options?: { override?: boolean }): void;

    static build<M extends Model>(this: ModelStatic<M>, record?: CreationAttributes<M>, options?: BuildOptions): M;
    static bulkBuild<M extends Model>(this: ModelStatic<M>, records: ReadonlyArray<CreationAttributes<M>>, options?: BuildOptions): M[];
    static create<M extends Model, O extends CreateOptions<Attributes<M>> = CreateOptions<Attributes<M>>>(
      this: ModelStatic<M>,
      values?: MakeNullishOptional<M['_creationAttributes']>,
      options?: O
    ): Promise<M>;
    static bulkCreate<M extends Model>(this: ModelStatic<M>, records: ReadonlyArray<MakeNullishOptional<M['_creationAttributes']>>, options?: BulkCreateOptions<Attributes<M>>): Promise<M[]>;
    static findOrBuild<M extends Model>(this: ModelStatic<M>, options: FindOrCreateOptions<Attributes<M>, CreationAttributes<M>>): Promise<[M, boolean]>;
    static findOrCreate<M extends Model>(this: ModelStatic<M>, options: FindOrCreateOptions<Attributes<M>, CreationAttributes<M>>): Promise<[M, boolean]>;
    static findCreateFind<M extends Model>(this: ModelStatic<M>, options: FindOrCreateOptions<Attributes<M>, CreationAttributes<M>>): Promise<[M, boolean]>;
    static upsert<M extends Model>(this: ModelStatic<M>, values: CreationAttributes<M>, options?: UpsertOptions<Attributes<M>>): Promise<[M, boolean | null]>;

    static findAll<M extends Model>(this: ModelStatic<M>, options?: FindOptions<Attributes<M>>): Promise<M[]>;
    static findByPk<M extends Model>(this: ModelStatic<M>, identifier: number | string | bigint | Uint8Array, options?: Omit<FindOptions<Attributes<M>>, 'where'>): Promise<M | null>;
    static findOne<M extends Model>(this: ModelStatic<M>, options?: FindOptions<Attributes<M>>): Promise<M | null>;
    static findAndCountAll<M extends Model>(this: ModelStatic<M>, options?: FindAndCountOptions<Attributes<M>>): Promise<{ rows: M[]; count: number }>;
    static count<M extends Model>(this: ModelStatic<M>, options: CountWithOptions<Attributes<M>>): Promise<CountResultItem[]>;
    static count<M extends Model>(this: ModelStatic<M>, options?: Omit<CountOptions<Attributes<M>>, 'group'>): Promise<number>;
    static aggregate<T, M extends Model>(this: ModelStatic<M>, field: keyof Attributes<M> | '*', aggregateFunction: string, options?: AggregateOptions<T, Attributes<M>>): Promise<T>;
    static max<T extends DataType | unknown, M extends Model>(this: ModelStatic<M>, field: keyof Attributes<M>, options?: AggregateOptions<T, Attributes<M>>): Promise<T>;
    static min<T extends DataType | unknown, M extends Model>(this: ModelStatic<M>, field: keyof Attributes<M>, options?: AggregateOptions<T, Attributes<M>>): Promise<T>;
    static sum<T extends DataType | unknown, M extends Model>(this: ModelStatic<M>, field: keyof Attributes<M>, options?: AggregateOptions<T, Attributes<M>>): Promise<number>;
    static avg<M extends Model>(this: ModelStatic<M>, field: keyof Attributes<M>, options?: AggregateOptions<number, Attributes<M>>): Promise<number>;

    static update<M extends Model>(this: ModelStatic<M>, values: { [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal }, options: Omit<UpdateOptions<Attributes<M>>, 'returning'> & { returning?: false | undefined }): Promise<[affectedCount: number]>;
    static update<M extends Model>(this: ModelStatic<M>, values: { [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal }, options: UpdateOptions<Attributes<M>>): Promise<[affectedCount: number, affectedRows: M[]]>;
    static destroy<M extends Model>(this: ModelStatic<M>, options?: DestroyOptions<Attributes<M>>): Promise<number>;
    static restore<M extends Model>(this: ModelStatic<M>, options?: RestoreOptions<Attributes<M>>): Promise<void>;
    static increment<M extends Model>(this: ModelStatic<M>, fields: { [key in keyof Attributes<M>]?: number }, options: IncrementDecrementOptions<Attributes<M>>): Promise<[affectedRows: M[], affectedCount?: number]>;
    static increment<M extends Model>(this: ModelStatic<M>, fields: ReadonlyArray<keyof Attributes<M>> | keyof Attributes<M>, options: IncrementDecrementOptionsWithBy<Attributes<M>>): Promise<[affectedRows: M[], affectedCount?: number]>;
    static decrement<M extends Model>(this: ModelStatic<M>, fields: { [key in keyof Attributes<M>]?: number }, options: IncrementDecrementOptions<Attributes<M>>): Promise<[affectedRows: M[], affectedCount?: number]>;
    static decrement<M extends Model>(this: ModelStatic<M>, fields: ReadonlyArray<keyof Attributes<M>> | keyof Attributes<M>, options: IncrementDecrementOptionsWithBy<Attributes<M>>): Promise<[affectedRows: M[], affectedCount?: number]>;

    // associations
    static hasOne<M extends Model, T extends Model>(this: ModelStatic<M>, target: ModelStatic<T>, options?: HasOneOptions): HasOne<M, T>;
    static belongsTo<M extends Model, T extends Model>(this: ModelStatic<M>, target: ModelStatic<T>, options?: BelongsToOptions): BelongsTo<M, T>;
    static hasMany<M extends Model, T extends Model>(this: ModelStatic<M>, target: ModelStatic<T>, options?: HasManyOptions): HasMany<M, T>;
    static belongsToMany<M extends Model, T extends Model>(this: ModelStatic<M>, target: ModelStatic<T>, options: BelongsToManyOptions): BelongsToMany<M, T>;

    // hooks
    static addHook<K extends keyof ModelHooks>(hookType: K, name: string, fn: ModelHooks[K]): typeof Model;
    static addHook<K extends keyof ModelHooks>(hookType: K, fn: ModelHooks[K]): typeof Model;
    static removeHook<K extends keyof ModelHooks>(hookType: K, name: string): typeof Model;
    static hasHook<K extends keyof ModelHooks>(hookType: K): boolean;
    static beforeValidate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: ValidationOptions) => HookReturn): void;
    static afterValidate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: ValidationOptions) => HookReturn): void;
    static beforeCreate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: CreateOptions<Attributes<M>>) => HookReturn): void;
    static afterCreate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: CreateOptions<Attributes<M>>) => HookReturn): void;
    static beforeUpdate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceUpdateOptions<Attributes<M>>) => HookReturn): void;
    static afterUpdate<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceUpdateOptions<Attributes<M>>) => HookReturn): void;
    static beforeSave<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: SaveOptions<Attributes<M>>) => HookReturn): void;
    static afterSave<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: SaveOptions<Attributes<M>>) => HookReturn): void;
    static beforeDestroy<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceDestroyOptions) => HookReturn): void;
    static afterDestroy<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceDestroyOptions) => HookReturn): void;
    static beforeRestore<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceRestoreOptions) => HookReturn): void;
    static afterRestore<M extends Model>(this: ModelStatic<M>, fn: (instance: M, options: InstanceRestoreOptions) => HookReturn): void;
    static beforeBulkCreate<M extends Model>(this: ModelStatic<M>, fn: (instances: M[], options: BulkCreateOptions<Attributes<M>>) => HookReturn): void;
    static afterBulkCreate<M extends Model>(this: ModelStatic<M>, fn: (instances: readonly M[], options: BulkCreateOptions<Attributes<M>>) => HookReturn): void;
    static beforeBulkUpdate<M extends Model>(this: ModelStatic<M>, fn: (options: UpdateOptions<Attributes<M>>) => HookReturn): void;
    static afterBulkUpdate<M extends Model>(this: ModelStatic<M>, fn: (options: UpdateOptions<Attributes<M>>) => HookReturn): void;
    static beforeBulkDestroy<M extends Model>(this: ModelStatic<M>, fn: (options: DestroyOptions<Attributes<M>>) => HookReturn): void;
    static afterBulkDestroy<M extends Model>(this: ModelStatic<M>, fn: (options: DestroyOptions<Attributes<M>>) => HookReturn): void;
    static beforeFind<M extends Model>(this: ModelStatic<M>, fn: (options: FindOptions<Attributes<M>>) => HookReturn): void;
    static afterFind<M extends Model>(this: ModelStatic<M>, fn: (instancesOrInstance: readonly M[] | M | null, options: FindOptions<Attributes<M>>) => HookReturn): void;
    static beforeSync(fn: (options: SyncOptions) => HookReturn): void;
    static afterSync(fn: (options: SyncOptions) => HookReturn): void;

    // instance members
    get<K extends keyof this>(key: K, options?: { plain?: boolean; clone?: boolean }): this[K];
    get(options?: { plain?: boolean; clone?: boolean }): TModelAttributes;
    getDataValue<K extends keyof TModelAttributes>(key: K): TModelAttributes[K];
    setDataValue<K extends keyof TModelAttributes>(key: K, value: TModelAttributes[K]): void;
    set<K extends keyof TModelAttributes>(key: K, value: TModelAttributes[K], options?: SetOptions): this;
    set(keys: Partial<TModelAttributes>, options?: SetOptions): this;
    changed<K extends keyof this>(key: K): boolean;
    changed<K extends keyof this>(key: K, dirty: boolean): void;
    changed(): false | string[];
    previous<K extends keyof TModelAttributes>(key: K): TModelAttributes[K] | undefined;
    previous(): Partial<TModelAttributes>;
    isSoftDeleted(): boolean;
    equals(other: Model): boolean;
    equalsOneOf(others: readonly Model[]): boolean;
    toJSON<T extends TModelAttributes>(): T;
    toJSON(): object;
    where(): object;
    validate(options?: ValidationOptions): Promise<void>;
    save(options?: SaveOptions<TModelAttributes>): Promise<this>;
    update<K extends keyof TModelAttributes>(key: K, value: TModelAttributes[K], options?: InstanceUpdateOptions<TModelAttributes>): Promise<this>;
    update(keys: { [key in keyof TModelAttributes]?: TModelAttributes[key] }, options?: InstanceUpdateOptions<TModelAttributes>): Promise<this>;
    destroy(options?: InstanceDestroyOptions): Promise<void>;
    restore(options?: InstanceRestoreOptions): Promise<void>;
    reload(options?: FindOptions<TModelAttributes>): Promise<this>;
    increment<K extends keyof TModelAttributes>(fields: K | readonly K[] | Partial<Record<K, number>>, options?: IncrementDecrementOptionsWithBy<TModelAttributes>): Promise<this>;
    decrement<K extends keyof TModelAttributes>(fields: K | readonly K[] | Partial<Record<K, number>>, options?: IncrementDecrementOptionsWithBy<TModelAttributes>): Promise<this>;
  }

  export interface InitOptions<M extends Model = Model> extends ModelOptions<M> {
    sequelize: Sequelize;
  }

  // ------------------------------------------------------------------ associations
  export interface AssociationOptions extends Hookable {
    as?: string | { singular: string; plural: string };
    foreignKey?: string | { name?: string; field?: string; allowNull?: boolean; type?: DataType; defaultValue?: unknown; [key: string]: unknown };
    onDelete?: ReferentialAction | string;
    onUpdate?: ReferentialAction | string;
    constraints?: boolean;
    hooks?: boolean;
    scope?: AssociationScope;
  }
  export type AssociationScope = { [scopeName: string]: unknown };
  export interface HasOneOptions extends AssociationOptions {
    sourceKey?: string;
    keyType?: DataType;
  }
  export interface BelongsToOptions extends AssociationOptions {
    targetKey?: string;
  }
  export interface HasManyOptions extends AssociationOptions {
    sourceKey?: string;
    keyType?: DataType;
  }
  export interface BelongsToManyOptions extends AssociationOptions {
    through: string | ModelStatic<any> | { model: string | ModelStatic<any>; scope?: AssociationScope; unique?: boolean; paranoid?: boolean };
    otherKey?: string | { name?: string; field?: string; allowNull?: boolean; [key: string]: unknown };
    sourceKey?: string;
    targetKey?: string;
    timestamps?: boolean;
    uniqueKey?: string;
  }
  export abstract class Association<S extends Model = Model, T extends Model = Model> {
    readonly source: ModelStatic<S>;
    readonly target: ModelStatic<T>;
    readonly isSelfAssociation: boolean;
    readonly isMultiAssociation: boolean;
    readonly isAliased: boolean;
    readonly as: string;
    readonly associationType: string;
    readonly foreignKey: string;
    readonly options: AssociationOptions;
    readonly accessors: { [name: string]: string };
  }
  export class HasOne<S extends Model = Model, T extends Model = Model> extends Association<S, T> {}
  export class BelongsTo<S extends Model = Model, T extends Model = Model> extends Association<S, T> {}
  export class HasMany<S extends Model = Model, T extends Model = Model> extends Association<S, T> {}
  export class BelongsToMany<S extends Model = Model, T extends Model = Model> extends Association<S, T> {
    readonly otherKey: string;
    readonly through: { model: ModelStatic<any> };
  }

  /** Option bags used by the generated accessors (getX, addX ...). Declare the accessors yourself on your model class. */
  export type BelongsToGetAssociationMixin<T extends Model> = (options?: FindOptions<Attributes<T>>) => Promise<T | null>;
  export type BelongsToSetAssociationMixin<T extends Model, TPrimaryKey> = (newAssociation?: T | TPrimaryKey, options?: SaveOptions) => Promise<void>;
  export type BelongsToCreateAssociationMixin<T extends Model> = (values?: MakeNullishOptional<T['_creationAttributes']>, options?: CreateOptions<Attributes<T>>) => Promise<T>;
  export type HasOneGetAssociationMixin<T extends Model> = (options?: FindOptions<Attributes<T>>) => Promise<T | null>;
  export type HasOneSetAssociationMixin<T extends Model, TPrimaryKey> = (newAssociation?: T | TPrimaryKey, options?: SaveOptions) => Promise<void>;
  export type HasOneCreateAssociationMixin<T extends Model> = (values?: MakeNullishOptional<T['_creationAttributes']>, options?: CreateOptions<Attributes<T>>) => Promise<T>;
  export type HasManyGetAssociationsMixin<T extends Model> = (options?: FindOptions<Attributes<T>>) => Promise<T[]>;
  export type HasManySetAssociationsMixin<T extends Model, TPrimaryKey> = (newAssociations?: ReadonlyArray<T | TPrimaryKey>, options?: object) => Promise<void>;
  export type HasManyAddAssociationsMixin<T extends Model, TPrimaryKey> = (newAssociations?: ReadonlyArray<T | TPrimaryKey>, options?: object) => Promise<void>;
  export type HasManyAddAssociationMixin<T extends Model, TPrimaryKey> = (newAssociation?: T | TPrimaryKey, options?: object) => Promise<void>;
  export type HasManyCreateAssociationMixin<T extends Model> = (values?: MakeNullishOptional<T['_creationAttributes']>, options?: CreateOptions<Attributes<T>>) => Promise<T>;
  export type HasManyRemoveAssociationMixin<T extends Model, TPrimaryKey> = (oldAssociated?: T | TPrimaryKey, options?: object) => Promise<void>;
  export type HasManyRemoveAssociationsMixin<T extends Model, TPrimaryKey> = (oldAssociateds?: ReadonlyArray<T | TPrimaryKey>, options?: object) => Promise<void>;
  export type HasManyHasAssociationMixin<T extends Model, TPrimaryKey> = (target: T | TPrimaryKey, options?: object) => Promise<boolean>;
  export type HasManyHasAssociationsMixin<T extends Model, TPrimaryKey> = (targets: ReadonlyArray<T | TPrimaryKey>, options?: object) => Promise<boolean>;
  export type HasManyCountAssociationsMixin<T extends Model> = (options?: CountOptions<Attributes<T>>) => Promise<number>;
  export type BelongsToManyGetAssociationsMixin<T extends Model> = (options?: FindOptions<Attributes<T>>) => Promise<T[]>;
  export type BelongsToManySetAssociationsMixin<T extends Model, TModelPrimaryKey> = (newAssociations?: ReadonlyArray<T | TModelPrimaryKey>, options?: object) => Promise<void>;
  export type BelongsToManyAddAssociationsMixin<T extends Model, TModelPrimaryKey> = (newAssociations?: ReadonlyArray<T | TModelPrimaryKey>, options?: object) => Promise<void>;
  export type BelongsToManyAddAssociationMixin<T extends Model, TModelPrimaryKey> = (newAssociation?: T | TModelPrimaryKey, options?: object) => Promise<void>;
  export type BelongsToManyCreateAssociationMixin<T extends Model> = (values?: MakeNullishOptional<T['_creationAttributes']>, options?: object) => Promise<T>;
  export type BelongsToManyRemoveAssociationMixin<T extends Model, TModelPrimaryKey> = (oldAssociated?: T | TModelPrimaryKey, options?: object) => Promise<void>;
  export type BelongsToManyRemoveAssociationsMixin<T extends Model, TModelPrimaryKey> = (oldAssociateds?: ReadonlyArray<T | TModelPrimaryKey>, options?: object) => Promise<void>;
  export type BelongsToManyHasAssociationMixin<T extends Model, TModelPrimaryKey> = (target: T | TModelPrimaryKey, options?: object) => Promise<boolean>;
  export type BelongsToManyHasAssociationsMixin<T extends Model, TModelPrimaryKey> = (targets: ReadonlyArray<T | TModelPrimaryKey>, options?: object) => Promise<boolean>;
  export type BelongsToManyCountAssociationsMixin<T extends Model> = (options?: object) => Promise<number>;

  // ------------------------------------------------------------------ Transaction
  export interface TransactionOptions extends Logger {
    autocommit?: boolean;
    isolationLevel?: string | null;
    type?: string | null;
    deferrables?: unknown;
    readOnly?: boolean;
    transaction?: Transaction | null;
  }
  export class Transaction {
    constructor(sequelize: Sequelize, options: TransactionOptions);
    readonly id: string;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    afterCommit(fn: (transaction: Transaction) => void | Promise<void>): void;
    static readonly LOCK: typeof LOCK;
    static readonly ISOLATION_LEVELS: typeof ISOLATION_LEVELS;
    static readonly TYPES: typeof TYPES;
    LOCK: typeof LOCK;
  }
  const LOCK: { UPDATE: 'UPDATE'; SHARE: 'SHARE'; KEY_SHARE: 'KEY SHARE'; NO_KEY_UPDATE: 'NO KEY UPDATE' };
  const ISOLATION_LEVELS: { READ_UNCOMMITTED: 'READ UNCOMMITTED'; READ_COMMITTED: 'READ COMMITTED'; REPEATABLE_READ: 'REPEATABLE READ'; SERIALIZABLE: 'SERIALIZABLE' };
  const TYPES: { DEFERRED: 'DEFERRED'; IMMEDIATE: 'IMMEDIATE'; EXCLUSIVE: 'EXCLUSIVE' };

  // ------------------------------------------------------------------ raw queries
  export enum QueryTypes {
    SELECT = 'SELECT',
    INSERT = 'INSERT',
    UPDATE = 'UPDATE',
    BULKUPDATE = 'BULKUPDATE',
    BULKDELETE = 'BULKDELETE',
    DELETE = 'DELETE',
    UPSERT = 'UPSERT',
    VERSION = 'VERSION',
    SHOWTABLES = 'SHOWTABLES',
    SHOWINDEXES = 'SHOWINDEXES',
    DESCRIBE = 'DESCRIBE',
    RAW = 'RAW',
    FOREIGNKEYS = 'FOREIGNKEYS'
  }
  export interface QueryOptions extends Logger, Transactionable {
    type?: QueryTypes | string;
    replacements?: { [key: string]: unknown } | unknown[];
    bind?: { [key: string]: unknown } | unknown[];
    raw?: boolean;
    plain?: boolean;
    nest?: boolean;
    model?: ModelStatic<any>;
    mapToModel?: boolean;
    fieldMap?: { [key: string]: string };
    benchmark?: boolean;
  }
  export interface QueryOptionsWithType<T extends QueryTypes> extends QueryOptions {
    type: T;
  }
  export interface QueryOptionsWithModel<M extends Model> extends QueryOptions {
    model: ModelStatic<M>;
  }

  // ------------------------------------------------------------------ QueryInterface
  export interface QueryInterfaceIndexOptions extends Logger, Transactionable {
    name?: string;
    unique?: boolean;
    fields?: string[];
    type?: string;
    using?: string;
    where?: WhereOptions;
    concurrently?: boolean;
  }
  export interface QueryInterfaceCreateTableOptions extends Logger, Transactionable {
    uniqueKeys?: { [name: string]: { fields: string[] } };
    charset?: string;
    collate?: string;
    engine?: string;
    comment?: string;
  }
  export type QueryInterfaceAttribute = DataType | ModelAttributeColumnOptions;
  export class QueryInterface {
    readonly sequelize: Sequelize;
    createTable(tableName: string | { tableName: string; schema?: string }, attributes: { [name: string]: QueryInterfaceAttribute }, options?: QueryInterfaceCreateTableOptions): Promise<void>;
    dropTable(tableName: string | { tableName: string }, options?: Logger & Transactionable): Promise<void>;
    dropAllTables(options?: Logger & Transactionable): Promise<void>;
    renameTable(before: string, after: string, options?: Logger & Transactionable): Promise<void>;
    showAllTables(options?: Logger & Transactionable): Promise<string[]>;
    tableExists(tableName: string, options?: Logger & Transactionable): Promise<boolean>;
    describeTable(tableName: string | { tableName: string }, options?: Logger & Transactionable): Promise<{ [column: string]: { type: string; allowNull: boolean; defaultValue: unknown; primaryKey: boolean; autoIncrement?: boolean; comment?: string | null } }>;
    addColumn(table: string | { tableName: string }, key: string, attribute: QueryInterfaceAttribute, options?: Logger & Transactionable): Promise<void>;
    removeColumn(table: string | { tableName: string }, attribute: string, options?: Logger & Transactionable): Promise<void>;
    changeColumn(table: string | { tableName: string }, attribute: string, dataTypeOrOptions: QueryInterfaceAttribute, options?: Logger & Transactionable): Promise<void>;
    renameColumn(table: string | { tableName: string }, attrNameBefore: string, attrNameAfter: string, options?: Logger & Transactionable): Promise<void>;
    addIndex(tableName: string | { tableName: string }, attributes: string[], options?: QueryInterfaceIndexOptions): Promise<void>;
    addIndex(tableName: string | { tableName: string }, options: QueryInterfaceIndexOptions & { fields: string[] }): Promise<void>;
    removeIndex(tableName: string | { tableName: string }, indexNameOrAttributes: string | string[], options?: Logger & Transactionable): Promise<void>;
    showIndex(tableName: string | { tableName: string }, options?: Logger & Transactionable): Promise<object[]>;
    addConstraint(tableName: string, options: { type: 'unique' | 'primary key' | 'foreign key' | 'check' | 'default'; fields: string[]; name?: string; references?: { table: string; field: string }; onDelete?: string; onUpdate?: string; [key: string]: unknown }): Promise<void>;
    removeConstraint(tableName: string, constraintName: string, options?: Logger & Transactionable): Promise<void>;
    bulkInsert(tableName: string | { tableName: string }, records: object[], options?: Logger & Transactionable): Promise<void>;
    bulkUpdate(tableName: string | { tableName: string }, values: object, identifier: WhereOptions, options?: Logger & Transactionable): Promise<void>;
    bulkDelete(tableName: string | { tableName: string }, identifier: WhereOptions, options?: Logger & Transactionable): Promise<void>;
    truncate(tableName: string, options?: Logger & Transactionable): Promise<void>;
    getForeignKeyReferencesForTable(tableName: string, options?: Logger & Transactionable): Promise<object[]>;
    createDatabase(name: string, options?: object): Promise<void>;
    dropDatabase(name: string, options?: object): Promise<void>;
    createSchema(schema?: string, options?: object): Promise<void>;
    dropSchema(schema: string, options?: object): Promise<void>;
  }

  // ------------------------------------------------------------------ Sequelize
  export type Dialect = 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'mssql' | 'db2' | 'snowflake' | 'oracle';
  export interface Options extends Logger {
    dialect?: Dialect;
    storage?: string;
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string | null;
    define?: ModelOptions;
    query?: QueryOptions;
    sync?: SyncOptions;
    timezone?: string;
    pool?: { max?: number; min?: number; idle?: number; acquire?: number; evict?: number };
    hooks?: Partial<SequelizeHooks>;
    benchmark?: boolean;
    isolationLevel?: string;
    transactionType?: string;
    dialectOptions?: { [key: string]: unknown };
    dialectModule?: unknown;
    protocol?: string;
    ssl?: boolean;
    native?: boolean;
    quoteIdentifiers?: boolean;
    retry?: { max?: number; match?: Array<string | RegExp> };
    logQueryParameters?: boolean;
    typeValidation?: boolean;
    omitNull?: boolean;
    [key: string]: unknown;
  }
  export interface SequelizeHooks extends ModelHooks<Model, any> {
    beforeDefine(attributes: ModelAttributes<Model, any>, options: ModelOptions): void;
    afterDefine(model: ModelStatic<Model>): void;
    beforeInit(config: Options, options: Options): void;
    afterInit(sequelize: Sequelize): void;
    beforeConnect(config: object): HookReturn;
    afterConnect(connection: unknown, config: object): HookReturn;
    beforeDisconnect(connection: unknown): HookReturn;
    afterDisconnect(connection: unknown): HookReturn;
  }

  export class Sequelize {
    constructor(uri: string, options?: Options);
    constructor(options: Options);
    constructor(database: string, username: string | undefined, password: string | undefined, options?: Options);

    static readonly Sequelize: typeof Sequelize;
    static readonly default: typeof Sequelize;
    static readonly version: string;
    static readonly Model: typeof Model;
    static readonly Transaction: typeof Transaction;
    static readonly QueryTypes: typeof QueryTypes;
    static readonly Op: OpTypes;
    static readonly DataTypes: DataTypesStatic;
    static readonly STRING: StringDataTypeConstructor;
    static readonly TEXT: LengthDataTypeConstructor;
    static readonly INTEGER: NumberDataTypeConstructor;
    static readonly BIGINT: NumberDataTypeConstructor;
    static readonly FLOAT: NumberDataTypeConstructor;
    static readonly DOUBLE: NumberDataTypeConstructor;
    static readonly DECIMAL: DecimalDataTypeConstructor;
    static readonly BOOLEAN: SimpleDataTypeConstructor;
    static readonly DATE: DateDataTypeConstructor;
    static readonly DATEONLY: SimpleDataTypeConstructor;
    static readonly UUID: SimpleDataTypeConstructor;
    static readonly UUIDV4: SimpleDataTypeConstructor;
    static readonly JSON: SimpleDataTypeConstructor;
    static readonly ENUM: EnumDataTypeConstructor;
    static readonly ARRAY: ArrayDataTypeConstructor;
    static fn(fn: string, ...args: unknown[]): Fn;
    static col(col: string): Col;
    static cast(val: unknown, type: string): Cast;
    static literal(val: string): Literal;
    static where(attr: unknown, comparator: unknown, logic?: unknown): Where;
    static and(...args: WhereOptions[]): AndOperator;
    static or(...args: WhereOptions[]): OrOperator;
    static json(conditionsOrPath: string | object, value?: string | number | boolean): Json;
    static random(): Fn;

    readonly models: { [modelName: string]: ModelStatic<Model> };
    readonly options: Options;
    readonly config: { database?: string; username?: string; password?: string | null; host?: string; port?: number | string; [key: string]: unknown };

    getDialect(): string;
    getDatabaseName(): string;
    getQueryInterface(): QueryInterface;
    readonly queryInterface: QueryInterface;

    define<M extends Model, TAttributes = Attributes<M>>(modelName: string, attributes: ModelAttributes<M, TAttributes>, options?: ModelOptions<M>): ModelStatic<M>;
    model<M extends Model = Model>(modelName: string): ModelStatic<M>;
    isDefined(modelName: string): boolean;

    sync(options?: SyncOptions): Promise<this>;
    drop(options?: DropOptions): Promise<unknown[]>;
    truncate(options?: TruncateOptions): Promise<unknown[]>;
    authenticate(options?: QueryOptions): Promise<void>;
    validate(options?: QueryOptions): Promise<void>;
    close(): Promise<void>;
    databaseVersion(): Promise<string>;

    transaction<T>(options: TransactionOptions, autoCallback: (t: Transaction) => PromiseLike<T>): Promise<T>;
    transaction<T>(autoCallback: (t: Transaction) => PromiseLike<T>): Promise<T>;
    transaction(options?: TransactionOptions): Promise<Transaction>;

    query<M extends Model>(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithModel<M> & { plain: true }): Promise<M | null>;
    query<M extends Model>(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithModel<M>): Promise<M[]>;
    query<T extends object>(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithType<QueryTypes.SELECT> & { plain: true }): Promise<T | null>;
    query<T extends object>(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithType<QueryTypes.SELECT>): Promise<T[]>;
    query(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithType<QueryTypes.UPDATE | QueryTypes.BULKUPDATE>): Promise<[undefined, number]>;
    query(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithType<QueryTypes.DELETE | QueryTypes.BULKDELETE>): Promise<number>;
    query(sql: string | { query: string; values: unknown[] }, options: QueryOptionsWithType<QueryTypes.INSERT>): Promise<[number, number]>;
    query(sql: string | { query: string; values: unknown[] }, options: QueryOptions & { plain: true }): Promise<{ [key: string]: unknown } | null>;
    query(sql: string | { query: string; values: unknown[] }, options?: QueryOptions): Promise<[unknown[], unknown]>;

    escape(value: unknown): string;
    fn(fn: string, ...args: unknown[]): Fn;
    col(col: string): Col;
    cast(val: unknown, type: string): Cast;
    literal(val: string): Literal;
    where(attr: unknown, comparator: unknown, logic?: unknown): Where;
    random(): Fn;

    addHook<K extends keyof SequelizeHooks>(hookType: K, name: string, fn: SequelizeHooks[K]): this;
    addHook<K extends keyof SequelizeHooks>(hookType: K, fn: SequelizeHooks[K]): this;
    removeHook<K extends keyof SequelizeHooks>(hookType: K, name: string): this;
    hasHook<K extends keyof SequelizeHooks>(hookType: K): boolean;
    beforeCreate(fn: ModelHooks['beforeCreate']): void;
    afterCreate(fn: ModelHooks['afterCreate']): void;
    beforeUpdate(fn: ModelHooks['beforeUpdate']): void;
    afterUpdate(fn: ModelHooks['afterUpdate']): void;
    beforeDestroy(fn: ModelHooks['beforeDestroy']): void;
    afterDestroy(fn: ModelHooks['afterDestroy']): void;
    beforeFind(fn: ModelHooks['beforeFind']): void;
    afterFind(fn: ModelHooks['afterFind']): void;
    beforeBulkCreate(fn: ModelHooks['beforeBulkCreate']): void;
    afterBulkCreate(fn: ModelHooks['afterBulkCreate']): void;
    beforeSync(fn: ModelHooks['beforeSync']): void;
    afterSync(fn: ModelHooks['afterSync']): void;
  }

  export const Utils: {
    camelize(s: string): string;
    underscore(s: string): string;
    pluralize(s: string): string;
    singularize(s: string): string;
    uppercaseFirst(s: string): string;
    [key: string]: unknown;
  };
  export const Validator: { [name: string]: (...args: any[]) => boolean };
  export const Deferrable: { INITIALLY_DEFERRED: string; INITIALLY_IMMEDIATE: string; NOT: string };
  export const version: string;
  export { Sequelize as default };
}
