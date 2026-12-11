import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';

type LessonRecord = Record<string, JavaScriptLesson>;

/**
 * Each lesson group is its own lazy chunk, so a reader only downloads the
 * lessons of the group they open. Regenerate with scripts/generate-lesson-registry.js
 * when a lesson id is added or moved.
 */
const lessonFileForId = new Map<string, string>([
  ['intro', 'getting-started'],
  ['manuals', 'getting-started'],
  ['code-editors', 'getting-started'],
  ['developer-console', 'getting-started'],
  ['fundamentals', 'getting-started'],
  ['hello-world', 'fundamentals-basics'],
  ['code-structure', 'fundamentals-basics'],
  ['modern-mode', 'fundamentals-basics'],
  ['variables', 'variables'],
  ['advanced-iteration', 'errors-iteration'],
  ['advanced-working', 'functions-core'],
  ['array-methods', 'data-types-collections'],
  ['arrays', 'data-types-collections'],
  ['arrow-revisited', 'functions-binding'],
  ['arrowFunctions', 'fundamentals-d'],
  ['async-await', 'promises-advanced'],
  ['async-iteration', 'errors-iteration'],
  ['automated', 'code-quality-a'],
  ['basic-syntax', 'classes'],
  ['basics-objects', 'objects-basics'],
  ['callbacks', 'promises-core'],
  ['class-checking', 'classes-advanced'],
  ['class-inheritance', 'classes'],
  ['classes', 'classes'],
  ['coding-style', 'code-quality-b'],
  ['comments', 'code-quality-a'],
  ['comparisons', 'fundamentals-b'],
  ['conditionals', 'fundamentals-b'],
  ['configuration', 'configuration'],
  ['constructor', 'objects-advanced'],
  ['dataTypes', 'fundamentals-a'],
  ['date-and-time', 'data-types-utilities'],
  ['debugging', 'code-quality-a'],
  ['decorators', 'functions-binding'],
  ['destructuring', 'data-types-utilities'],
  ['dynamic-imports', 'modules'],
  ['error-handling', 'errors-iteration'],
  ['error-handling-with', 'promises-core'],
  ['export-and-import', 'modules'],
  ['expressions', 'fundamentals-d'],
  ['extending-built', 'classes-advanced'],
  ['extending-error', 'errors-iteration'],
  ['flags-and-descriptors', 'configuration'],
  ['function-binding', 'functions-binding'],
  ['function-object', 'functions-advanced'],
  ['functions', 'fundamentals-c'],
  ['garbage-collection', 'objects-advanced'],
  ['generators', 'errors-iteration'],
  ['getters-and-setters', 'configuration'],
  ['global-object', 'functions-advanced'],
  ['interaction', 'fundamentals-a'],
  ['iterables', 'data-types-collections'],
  ['json-methods', 'data-types-utilities'],
  ['logical', 'fundamentals-b'],
  ['loops', 'fundamentals-c'],
  ['map-and-set', 'data-types-collections'],
  ['microtasks', 'promises-advanced'],
  ['mixins', 'classes-advanced'],
  ['modules', 'modules'],
  ['modules-duction', 'modules'],
  ['native-prototypes', 'prototypes'],
  ['new-function', 'functions-advanced'],
  ['ninja-code', 'code-quality-b'],
  ['nullish', 'fundamentals-b'],
  ['numbers', 'data-types-primitives'],
  ['object-methods', 'objects-basics'],
  ['object-references', 'objects-advanced'],
  ['objects', 'objects-basics'],
  ['operators', 'fundamentals-a'],
  ['optional-chaining', 'objects-advanced'],
  ['polyfills', 'code-quality-b'],
  ['primitive-conversion', 'objects-advanced'],
  ['primitives', 'data-types-primitives'],
  ['primitives-data-types', 'data-types-primitives'],
  ['private-and-protected', 'classes-advanced'],
  ['promise', 'promises-core'],
  ['promise-api', 'promises-advanced'],
  ['promises', 'promises-core'],
  ['promises-chaining', 'promises-core'],
  ['promisification', 'promises-advanced'],
  ['prototypal', 'prototypes'],
  ['prototype', 'prototypes'],
  ['prototype-methods', 'prototypes'],
  ['prototypes', 'prototypes'],
  ['recursion-and-stack', 'functions-core'],
  ['scheduling', 'functions-advanced'],
  ['specialValues', 'fundamentals-d'],
  ['spread-syntax', 'functions-core'],
  ['static-properties', 'classes'],
  ['strings', 'data-types-primitives'],
  ['switch', 'fundamentals-c'],
  ['symbol-type', 'objects-basics'],
  ['the-old', 'functions-core'],
  ['try-catch', 'errors-iteration'],
  ['typeConversions', 'fundamentals-a'],
  ['values-entries', 'data-types-utilities'],
  ['variable-scope', 'functions-core'],
  ['weakmap', 'data-types-utilities'],
]);

const loaders = new Map<string, () => Promise<LessonRecord>>([
  ['getting-started', () => import('./getting-started.data').then(m => m.gettingStartedLessons)],
  ['fundamentals-basics', () => import('./fundamentals-basics.data').then(m => m.fundamentalsBasicsLessons)],
  ['variables', () => import('./variables.data').then(m => m.variablesLessons)],
  ['classes-advanced', () => import('./classes-advanced.data').then(m => m.classesAdvancedLessons)],
  ['classes', () => import('./classes.data').then(m => m.classesLessons)],
  ['code-quality-a', () => import('./code-quality-a.data').then(m => m.codeQualityALessons)],
  ['code-quality-b', () => import('./code-quality-b.data').then(m => m.codeQualityBLessons)],
  ['configuration', () => import('./configuration.data').then(m => m.configurationLessons)],
  ['data-types-collections', () => import('./data-types-collections.data').then(m => m.dataTypesCollectionsLessons)],
  ['data-types-primitives', () => import('./data-types-primitives.data').then(m => m.dataTypesPrimitivesLessons)],
  ['data-types-utilities', () => import('./data-types-utilities.data').then(m => m.dataTypesUtilitiesLessons)],
  ['errors-iteration', () => import('./errors-iteration.data').then(m => m.errorsIterationLessons)],
  ['functions-advanced', () => import('./functions-advanced.data').then(m => m.functionsAdvancedLessons)],
  ['functions-binding', () => import('./functions-binding.data').then(m => m.functionsBindingLessons)],
  ['functions-core', () => import('./functions-core.data').then(m => m.functionsCoreLessons)],
  ['fundamentals-a', () => import('./fundamentals-a.data').then(m => m.fundamentalsALessons)],
  ['fundamentals-b', () => import('./fundamentals-b.data').then(m => m.fundamentalsBLessons)],
  ['fundamentals-c', () => import('./fundamentals-c.data').then(m => m.fundamentalsCLessons)],
  ['fundamentals-d', () => import('./fundamentals-d.data').then(m => m.fundamentalsDLessons)],
  ['modules', () => import('./modules.data').then(m => m.modulesLessons)],
  ['objects-advanced', () => import('./objects-advanced.data').then(m => m.objectsAdvancedLessons)],
  ['objects-basics', () => import('./objects-basics.data').then(m => m.objectsBasicsLessons)],
  ['promises-advanced', () => import('./promises-advanced.data').then(m => m.promisesAdvancedLessons)],
  ['promises-core', () => import('./promises-core.data').then(m => m.promisesCoreLessons)],
  ['prototypes', () => import('./prototypes.data').then(m => m.prototypesLessons)],
]);

const cache = new Map<string, Promise<LessonRecord>>();

export function loadJavaScriptLesson(lessonId: string): Promise<JavaScriptLesson | undefined> {
  const file = lessonFileForId.get(lessonId);
  const loader = file ? loaders.get(file) : undefined;
  if (!file || !loader) {
    return Promise.resolve(undefined);
  }
  let pending = cache.get(file);
  if (!pending) {
    pending = loader();
    cache.set(file, pending);
    // A failed chunk download must not stay cached, otherwise every later visit fails too.
    pending.catch(() => cache.delete(file));
  }
  return pending.then(record => (Object.prototype.hasOwnProperty.call(record, lessonId) ? record[lessonId] : undefined));
}
