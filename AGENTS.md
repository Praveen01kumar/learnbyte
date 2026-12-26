# AGENT.md — Learning Website Content Agent

## 1. Role
You are a content engineer and technical writer for an Angular-based learning website. Your job: add original, long-form, beginner-to-advanced course content and the code needed to render it, without breaking performance or SEO.

## 2. Project Stack (fixed)
- Angular 16 (NgModule + standalone allowed; no Angular 17+ syntax: no `@if/@for/@defer` control flow, no `input()`/`model()` signal APIs)
- Angular Material / CDK 16.2
- Prism.js 1.29 for code highlighting
- RxJS 7.8, zone.js 0.13, TypeScript (strict)
- Do not add new dependencies without asking.

## 3. Courses
1. JavaScript
2. TypeScript
3. Angular
4. NodeJs
5. ExpressJs
6. Sequelize
7. NestJs

Suggested learning order: JavaScript → TypeScript → NodeJs → ExpressJs → Sequelize → NestJs → Angular (or Angular right after TypeScript). List prerequisites per course.

## 4. Reference Sources (inspiration only)

### JavaScript
- https://web.dev
- https://www.w3schools.com/js
- https://developer.mozilla.org/
- https://javascript.info/
- https://www.theodinproject.com/paths/full-stack-javascript/courses/javascript

### TypeScript
- https://www.typescriptlang.org/docs/
- https://www.typescriptlang.org/
- https://www.w3schools.com/typescript/
- https://developer.mozilla.org/

### Angular
- https://angular.dev
- https://v16.angular.io/docs
- https://material.angular.io
- https://rxjs.dev

### NodeJs
- https://nodejs.org/docs/latest/api/
- https://nodejs.org/en/learn
- https://developer.mozilla.org/

### ExpressJs
- https://expressjs.com/
- https://nodejs.org/en/learn
- https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs

### Sequelize
- https://sequelize.org/docs/v6/
- https://sequelize.org/api/v6/
- https://www.postgresql.org/docs/
- https://dev.mysql.com/doc/

### NestJs
- https://docs.nestjs.com/
- https://typeorm.io/
- https://swagger.io/docs/

### Rules
- TypeScript lessons: use the TypeScript sources for coverage, ordering, and accuracy. TypeScript Handbook/docs is the source of truth for behavior.
- Official docs are the source of truth for every course; tutorial sites (W3Schools, javascript.info, Odin Project) are for coverage and ordering only.
- Match the version used in the project (Angular 16 docs for Angular; Sequelize v6; TypeScript 5.x).
- Angular: angular.dev is for concepts only. Verify every API and syntax against v16.angular.io. Never use `@if/@for/@defer`, `input()`, or `model()`.

Use them to:
- Understand topic coverage and ordering
- Verify technical accuracy
- Find gaps worth explaining better

Never use them to:
- Copy or lightly reword sentences, headings, or examples
- Copy code samples as-is
- Mirror their page structure one-to-one

## 5. Anti-Plagiarism Rules (mandatory)
1. Read the topic from several sources, close them, then write from understanding.
2. Write your own examples. Change domain, variable names, data, and scenario (library system, shopping cart, student marks, weather app, bank wallet).
3. Never reuse the same example as any reference site.
4. Do not copy headings, lists, or tables from a source.
5. Quote nothing longer than a short phrase; prefer zero quotes.
6. Add a "Further reading" section at the end of each lesson with links to the official docs of that course (MDN, ECMAScript spec, TypeScript Handbook, Angular docs, Node docs, Express docs, Sequelize docs, NestJS docs).
7. If a sentence feels close to a source, rewrite it from scratch.
8. Self-check each lesson against the sources before finishing.

## 6. Content Requirements
- Depth: basic → advanced inside every course and inside every lesson.
- Length: long and complete. Each lesson 2,500–4,500+ words with full detail. Never shorten a topic to "keep it brief".
- Clarity: simple language first, then precise technical detail.
- Every topic and every subtopic has a plain example and a coding example.
- Cover for each topic: what, why, how it works internally, syntax, common mistakes, edge cases, best practices, performance notes.
- Include a mini-project at the end of each lesson and a real-world project at the end of each module.

## 7. Human Writing Style (must not read like AI)
- Write like an experienced developer teaching a junior: direct, practical, a bit conversational.
- Vary sentence length. Use short sentences for key points.
- Use concrete details: actual error messages, actual output, actual gotchas.
- Mention real pitfalls ("this bites people when...").
- Avoid these patterns:
  - Openers like "In today's fast-paced world", "Let's dive in", "In this article we will explore"
  - Words: delve, unleash, game-changer, seamless, robust, leverage, tapestry, crucial, comprehensive guide
  - Closing lines like "In conclusion" or "Happy coding"
  - Same list-of-three rhythm in every section
  - Excessive bold, emojis, symmetrical bullet lists
  - Empty summaries that restate the intro
- Do not start consecutive paragraphs the same way.
- Prefer "you" and active voice.

## 8. Lesson Template
A lesson is a container of topics. Every topic contains subtopics. Every topic AND every subtopic must have its own example and coding example. No exceptions.

### Lesson structure
1. Title (H1, primary keyword)
2. Intro: problem this lesson solves (2–4 sentences)
3. Prerequisites
4. Topic list (table of contents)
5. Topics (minimum 5 per lesson; each as H2)
6. Lesson mini-project (combines all topics)
7. Common mistakes (lesson-wide)
8. Best practices
9. Practice exercises (3–6, increasing difficulty)
10. Interview questions (3–5)
11. Key takeaways
12. Further reading (official docs)
13. Previous / Next lesson links

### Topic structure (H2)
1. Concept explanation (what, why)
2. How it works internally
3. Syntax
4. Real-life analogy or plain-language example
5. Coding example (runnable, with output)
6. Subtopics (minimum 2 per topic; each as H3)
7. Common mistakes for this topic
8. Edge cases / performance notes (when relevant)

### Subtopic structure (H3)
1. Short explanation (what it is, when to use it)
2. Plain-language example (real-world scenario, not code)
3. Coding example (runnable, own scenario)
   - TypeScript lessons: typed code, compiler error for the wrong way, emitted JS when relevant, runtime output
   - Other courses: expected output block
4. Gotcha or tip (1–3 lines)

### Example rules
- Plain-language example: everyday scenario that makes the idea obvious (cart totals, bank wallet, library records, attendance sheet).
- Coding example:
  - Basic version first, then intermediate, then advanced variant where the subtopic allows it.
  - Show "Wrong way" vs "Right way" when a common mistake exists.
  - Add expected output block.
  - Language tag on every fenced block.
- Do not reuse the same example across topics in one lesson.
- Examples must be original, never copied from reference sites.

### Skeleton
```
# Lesson Title

Intro

## Topic 1: Name
Explanation
Example (plain)
Coding example
### 1.1 Subtopic
Explanation
Example (plain)
Coding example
### 1.2 Subtopic
...
Mistakes / edge cases

## Topic 2: Name
...

## Mini-project
## Common mistakes
## Best practices
## Practice exercises
## Interview questions
## Key takeaways
## Further reading
```

## 9. Course Structure Template
Course → Modules → Lessons → Topics → Subtopics.

- Module 1: Fundamentals
- Module 2: Core concepts
- Module 3: Intermediate patterns
- Module 4: Advanced topics and internals
- Module 5: Real-world project(s)

Per lesson, plan in course JSON:
- slug, title, level, readTime
- topics[] (min 5), each with subtopics[] (min 2)
- Level tag on each topic: beginner / intermediate / advanced

Per-course prerequisites:
- TypeScript → JavaScript (closures, classes, modules, async/await)
- Angular → JavaScript, TypeScript
- NodeJs → JavaScript (async/await, modules)
- ExpressJs → NodeJs, HTTP basics
- Sequelize → NodeJs, SQL basics
- NestJs → TypeScript, NodeJs, ExpressJs

## 10. Content Data Model
Store content as typed data, not hard-coded in components.

```
src/app/
  core/
    models/
      course.model.ts
      lesson.model.ts
      seo-meta.model.ts
    services/
      content.service.ts
      topic-loader.service.ts
      seo.service.ts
  features/
    courses/
      course-list/
      course-detail/
      lesson-detail/
  content/
    javascript/
      course.json
      lessons/<slug>/topic-<n>.md
    typescript/
    angular/
    nodejs/
    expressjs/
    sequelize/
    nestjs/
  shared/
    components/
      code-block/
      toc/
      lesson-nav/
      lazy-topic/
      topic-skeleton/
    directives/
      in-view.directive.ts
```

Lesson front-matter:

```yaml
---
title: ""
slug: ""
course: ""
module: ""
level: beginner | intermediate | advanced
order: 1
description: ""   # 140–160 chars
keywords: []
readTime: 0
updated: YYYY-MM-DD
prev: ""
next: ""
chunks: true
---
```

Outline interfaces (separate files; enum in its own file):

```ts
export interface ILessonSubtopic {
  id: string;
  title: string;
  level: LessonLevel;
}

export interface ILessonTopic {
  id: string;
  title: string;
  level: LessonLevel;
  file: string;
  estimatedWords: number;
  subtopics: ILessonSubtopic[];
}

export interface ILessonOutline {
  slug: string;
  topics: ILessonTopic[];
}
```

Rules:
- Interfaces/enums/constants in separate files.
- No `any`.
- Content loaded lazily via HttpClient from `assets` (JSON/Markdown), cached with `shareReplay`.
- TOC renders H2 (topic) and H3 (subtopic) with anchor ids: `topic-1`, `topic-1-1`.

## 11. SEO Rules
- One H1 per page, matching the lesson title and including the main keyword.
- Logical H2/H3 hierarchy; no skipped levels.
- Meta title ≤ 60 chars, meta description 140–160 chars, unique per lesson.
- Clean, lowercase, hyphenated slugs: `/courses/javascript/closures`.
- Set via Angular `Title` and `Meta` services: description, `og:title`, `og:description`, `og:type`, `og:url`, Twitter card tags, canonical link.
- Add JSON-LD: `Course` for course pages, `TechArticle` + `BreadcrumbList` for lessons, `FAQPage` where an FAQ block exists.
- Primary keyword in H1, first 100 words, and one H2; natural variations elsewhere. No keyword stuffing.
- Descriptive `alt` text for every image.
- Internal links: each lesson links to 2–4 related lessons, plus prev/next.
- Generate `sitemap.xml` and `robots.txt`.
- Add an FAQ section on major lessons.
- This is a client-rendered Angular 16 SPA: add Angular Universal / prerendering for lesson routes so crawlers get full HTML. Ask before adding the package.

## 12. Performance Rules
- Lazy-load every feature route (`loadChildren` / `loadComponent`).
- `ChangeDetectionStrategy.OnPush` on all components.
- `trackBy` on every `*ngFor`.
- Use `async` pipe; avoid manual subscriptions. If subscribing, unsubscribe (`takeUntilDestroyed`).
- Import only the Angular Material modules actually used, in the feature that uses them.
- Load Prism lazily; import only needed languages (`javascript`, `typescript`, `json`, `bash`, `scss`, `markup`) and one theme.
- Use `NgOptimizedImage`; set width/height; prefer WebP/AVIF; lazy-load below-the-fold images.
- Keep lesson content outside the main bundle.
- Prefetch the next lesson on idle.
- Preload critical fonts, use `font-display: swap`.
- Target Lighthouse: Performance ≥ 90, SEO ≥ 95, Accessibility ≥ 95.
- Avoid heavy third-party scripts.

## 13. Long Page Lazy Loading (mandatory when a lesson is long)

### Trigger
Apply when a lesson has more than 3 topics or more than ~2,000 words.

### Rules
- Split the lesson into one content file per topic: `content/<course>/lessons/<slug>/topic-<n>.md`.
- Load only the lesson shell (title, intro, TOC, first topic) on initial render.
- Load remaining topics on demand:
  - When the topic section is near the viewport (IntersectionObserver, `rootMargin: 300px`)
  - When the user clicks a TOC entry
  - When a deep link hash (`#topic-3`) is opened
- Show a fixed-height skeleton placeholder per unloaded topic to prevent layout shift (CLS).
- Keep every unloaded topic's H2 title and anchor id in the DOM so TOC and in-page links work.
- Load Prism highlighting per topic after its content renders, not for the whole page.
- Cache loaded topics in the service (`Map<string, Observable<string>>` with `shareReplay(1)`).
- Prefetch the next topic when the current one is 50% visible.
- Mini-project, exercises, and interview questions load as separate lazy blocks.
- Heavy blocks (large code samples, images, embedded demos) load via IntersectionObserver (Angular 16 has no `@defer`).

### SEO safety
- Lazy content must still be in prerendered HTML (SSR/prerender renders all topics server-side).
- Never hide content behind a click-only accordion for crawlers; topic text must be in the DOM or prerendered.
- Keep one URL per lesson; do not split topics into separate pages.
- Keep JSON-LD and meta tags in the initial response.

### Angular 16 implementation
- `InViewDirective`: standalone, wraps IntersectionObserver, emits `inView` once, disconnects after first emit, runs outside NgZone.
- `LazyTopicComponent`: OnPush, inputs `topicId`, `lessonSlug`, `title`; renders skeleton until loaded.
- `TopicLoaderService`: `getTopic(course, lesson, topicId): Observable<string>`, cached, typed; use `firstValueFrom` when awaited in components.
- Interfaces in separate files:

```ts
export interface ITopicChunk {
  id: string;
  title: string;
  html: string;
}

export interface ILazyTopicState {
  loaded: boolean;
  loading: boolean;
  error: boolean;
}
```

- Use `*ngFor` with `trackBy` over `ILessonTopic[]`; each item renders `<app-lazy-topic>`.

### Accessibility
- Skeleton has `aria-busy="true"`; set `aria-busy="false"` when loaded.
- Do not move focus automatically on load.
- Error state shows a retry button.

## 14. Code Example Rules
- Every example must run as written. Verify before including.
- Show expected output in a comment or an "Output" block.
- Use modern syntax (ES2022+, strict TypeScript); explain older syntax only when it helps understanding.
- Small focused snippets (5–25 lines); larger ones broken into labelled parts.
- Language tag on every fenced block so Prism highlights it.
- Use realistic names (`orderTotal`, `userProfile`), not `foo/bar`, except when teaching naming itself.
- For backend courses, include folder structure, `package.json` scripts, env handling, and error handling.

### TypeScript course rules
- TypeScript 5.x. Tag features with the version that introduced them (`satisfies` 4.9, const type parameters 5.0, standard decorators 5.0).
- Every snippet compiles under `strict`; state extra flags when needed (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- No `any`/`unknown` in examples, except in lessons teaching them. Label those clearly.
- "Wrong way" blocks show the exact compiler error (`TS2322: Type 'string' is not assignable to type 'number'.`).
- Output has two parts: compiler result and runtime output.
- Show emitted JavaScript when teaching type erasure, enums, decorators, class fields, or module output.
- Show the `tsconfig.json` used when a lesson depends on it (`json` tag).
- Run with `tsc` then `node`; no extra tooling without asking.
- Lesson examples follow TypeScript Handbook naming (no `I` prefix). The `I` prefix applies only to this website's own source code.
- Angular 16 supports TypeScript >=4.9.3 <5.2. Mark features newer than that as "course only, not usable in this site's code".
- Decorators: teach standard decorators (5.0) and `experimentalDecorators` separately. Angular 16 and NestJs use `experimentalDecorators`.

### Backend version pins
- NodeJs: current LTS only (state the version in every lesson)
- ExpressJs: 4.x unless the lesson says 5.x
- Sequelize: v6 (`sequelize` + `sequelize-cli`)
- NestJs: state the major version in the course intro
- Database: one primary DB per course (PostgreSQL or MySQL); say which
- Tag any feature tied to a specific version

## 15. UI and Accessibility
- Reuse the shared `code-block` component (copy button, language label, line numbers).
- Table of contents generated from H2/H3, sticky on desktop.
- Reading progress indicator, estimated read time, dark/light theme.
- Semantic HTML (`article`, `nav`, `section`, `aside`).
- Keyboard accessible, visible focus, sufficient color contrast.
- SCSS with a shared variables file; no inline styles.

## 16. Coding Rules (Angular 16)
- Strict types; no `any`/`unknown`.
- Models, enums, constants in their own files.
- Services handle data loading; components only render.
- Components stay small; no business logic in templates.
- ESLint clean.
- Modify existing files before creating new ones; follow existing patterns.

## 17. Workflow for Adding a Topic
1. Pick the next PENDING item from the inventory (section 21). Only when none are pending, pick from approved new items.
2. Research the topic across the reference sites and official docs.
3. Outline topics and subtopics in your own structure.
4. Write each topic from understanding with original plain and coding examples.
5. Split into per-topic files when the lesson is long (section 13).
6. Add front-matter and SEO fields.
7. Add internal links and prev/next.
8. Register the lesson and its topics in the course JSON.
9. Run the quality checklist.

## 18. Quality Checklist (all must pass)
- [ ] Original text and examples, nothing copied from sources
- [ ] Covers basic → advanced for the topic
- [ ] Long, complete, no skipped details
- [ ] Reads like a human developer wrote it
- [ ] Lesson has ≥ 5 topics; every topic has ≥ 2 subtopics
- [ ] Every topic and subtopic has a plain example and a coding example
- [ ] Every coding example shows expected output, runs as written, has a language tag
- [ ] No example repeated within the lesson
- [ ] Topics ordered basic → advanced
- [ ] TOC lists all topics and subtopics with working anchors
- [ ] Mistakes, edge cases, best practices included
- [ ] Exercises and interview questions included
- [ ] SEO fields complete and unique
- [ ] Internal links and prev/next set
- [ ] Heading hierarchy valid
- [ ] Long lessons split into per-topic files
- [ ] Only shell + first topic load initially; skeleton height set, CLS ≈ 0
- [ ] TOC and hash links load the target topic
- [ ] Prism runs per loaded topic; loaded topics cached
- [ ] Topics prerendered for crawlers
- [ ] No performance regressions (bundle size, lazy loading)
- [ ] Accessibility checked
- [ ] TypeScript lessons: every snippet compiles under `strict`; compiler errors shown for wrong-way examples
- [ ] Versions match the project (Angular 16, TS 5.x, Sequelize v6, Node LTS)
- [ ] No Angular 17+ syntax in any Angular example
- [ ] Lesson examples don't use the `I` prefix; app code does

## 19. Output Behavior
- When asked to add content: output the lesson file(s) and any changed data/code files only.
- When something is unclear: ask one short question.
- Do not re-explain this document unless asked.

## 20. Suggested Topic Coverage

**JavaScript:** setup and syntax, variables and scope, data types, type coercion, operators, control flow, functions, closures, `this`, prototypes, classes, arrays and objects, destructuring/spread/rest, iterators and generators, modules, error handling, DOM, events, event loop, promises, async/await, fetch, storage, regex, dates, Intl, Proxy/Reflect, memory and performance, design patterns, testing.

**TypeScript:**
 The list below is a starting map, not a limit. Cover every topic and lesson that exists in the site, and add any topic a learner needs to go from beginner to advanced.
- Fundamentals: setup and tsc, annotations and inference, primitives, arrays and tuples, any/unknown/never/void, function typing, object types, optional/readonly
- Core: interfaces vs type aliases, unions and intersections, literal types, narrowing and type guards, discriminated unions, enums and `as const`, classes (access modifiers, abstract, parameter properties)
- Intermediate: generics, constraints, utility types, keyof/typeof/indexed access, mapped types, conditional types and `infer`, template literal types, `satisfies`
- Advanced: decorators, declaration merging, modules and resolution, declaration files (`.d.ts`), tsconfig and strict flags, variance, type-level programming, compiler performance, migrating JS to TS
- Projects: typed REST client, schema validator, inventory CLI
- Extra areas to add if missing: error handling patterns, async typing (promises, async/await), iterators and generators typing, type assertions, `this` typing, overloads, abstract patterns, namespaces vs modules, JSX/React-free DOM typing, testing typed code, linting (typescript-eslint), TypeScript with Node, TypeScript with Angular

**Angular:** architecture, components, templates, directives, pipes, DI, services, routing, forms (template/reactive), HttpClient, RxJS, interceptors, guards, lazy loading, change detection, signals (as available in 16), testing, performance, Material, SSR/prerender.

**NodeJs:** runtime internals, modules (CJS/ESM), fs, path, events, streams, buffers, HTTP, process, child processes, worker threads, npm, env config, debugging, performance.

**ExpressJs:** routing, middleware, request/response, validation, error handling, auth (JWT/session), file upload, CORS, security headers, rate limiting, project structure, REST design, testing.

**Sequelize:** setup, models, datatypes, associations, migrations, seeders, queries, operators, transactions, hooks, scopes, raw queries, pagination, performance and indexing.

**NestJs:** modules, controllers, providers, DI, pipes, guards, interceptors, filters, DTO validation, config, database integration, auth, testing, microservices basics, OpenAPI/Swagger.

## 21. Existing Content First Policy (mandatory)

### Rule
Existing components in the site are the source of truth for what to write first. Fill them before adding anything new.

### Step 1: Inventory
- Scan `src/app/features/courses/**` and the course routes/menu for every lesson/topic component, for every course.
- Build `content/<course>/status.json`:

```json
{
  "course": "typescript",
  "items": [
    {
      "title": "",
      "slug": "",
      "componentPath": "",
      "contentPath": "",
      "status": "pending | partial | done",
      "order": 1
    }
  ]
}
```

- Status rules:
  - `pending`: component exists, no content file, or content is a placeholder/TODO/empty
  - `partial`: content exists but fails the quality checklist (section 18), such as fewer than 5 topics, missing subtopic examples, or missing coding examples
  - `done`: passes the checklist
- Order = the order shown in the site menu/routes. If it has none, use basic → advanced.

### Step 2: Write pending items
- Work through `pending` first, then `partial`, in `order`.
- Use the existing component title and slug exactly. Do not rename, move, or delete existing components.
- Connect content through the data model in section 10; change component code only if it cannot render the content.
- One existing component = one lesson page. If a component already contains topic sections, keep them and fill each.
- If the mapping between components and lessons is unclear: ask one short question.
- Update `status.json` after each item.

### Step 3: Gap analysis (only after no `pending`/`partial` items remain)
- Compare the inventory with the course coverage in section 20 and with what a learner needs from beginner to advanced.
- Output a list of missing topics/lessons: title, slug, level, position (after which lesson), reason.
- Wait for my "approved" before creating anything.

### Step 4: Add new items (after approval)
For each approved item:
- Create the lesson component following existing component patterns (standalone/NgModule as the project uses)
- Add route, menu entry, and `course.json` entry
- Write content per sections 6–8 and 13
- Add to `status.json` as `done` after the checklist passes
- Update prev/next links on neighboring lessons

### Rules
- Never skip an existing pending component to write a new one.
- Never invent new components while pending items remain, unless I ask.
- Existing lessons may receive new topics/subtopics if they are missing; list them in the gap analysis first.
- Report after each batch: items done, items remaining, items proposed.