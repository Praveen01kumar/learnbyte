import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `project-rest-client`,
  course: `TypeScript`,
  module: `TypeScript Projects`,
  order: 137,
  title: `Project: Build a Typed REST Client in TypeScript`,
  subtitle: `Turn one table of endpoints into a client that knows every path parameter, request body and reply, and that notices when the server sends something else.`,
  introduction: [
    `In this project you build a typed REST client in TypeScript, a little over a hundred lines on top of fetch and without any package. The API belongs to an allotment association: garden plots that people can look at, book for a year and give back. Small enough to keep in your head, and it has everything that makes real clients awkward: parameters in the path, optional filters, bodies, empty replies and a server that sometimes has a bad day.`,
    `The usual starting point is a function per endpoint, each with its own string for the address and an as SomeType at the end. It works until the backend renames a field. Nothing turns red, and a week later someone asks why the page says "undefined m²".`,
    `You will go the other way. One table describes the API, everything else is derived from it: the names you can call, the arguments each call needs, and the type it returns. The replies are checked at run time, so the types are not a wish but a fact. Each step below runs on its own, and the final program puts the pieces together and talks to a real local server.`
  ],
  summary: [
    `A table with as const and satisfies is checked like an interface and stays as precise as its literals.`,
    `Template literal types read the parameters out of a path, and one function fills them in with encoding.`,
    `Decoders make reply types true, since the same function produces the type and the check.`,
    `A conditional rest tuple asks for input only where an endpoint needs it.`,
    `fetch resolves for every answer, so the status, an empty body and foreign content are your job.`,
    `Failures come back as a tagged union, sorted by the step in which they happened.`,
    `An injected send function and a local server cover the client from two sides.`
  ],
  metaTitle: `Build a Typed REST Client in TypeScript Step by Step`,
  metaDescription: `Build a typed REST client in TypeScript over fetch: endpoint table, typed path params and bodies, checked replies, timeouts, retry rules and local tests.`,
  keywords: [
    `typed rest client typescript`,
    `typescript fetch wrapper`,
    `typescript api client`,
    `typed endpoints`,
    `typed path parameters`,
    `validate api response typescript`,
    `fetch timeout typescript`,
    `mock fetch typescript`
  ],
  level: `advanced`,
  readTime: 56,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · satisfies needs 4.9+, the fetch function is global since Node 18`,
  prerequisites: [
    `fetch, HTTP methods and status codes at the level of everyday use.`,
    `Generics, conditional types with infer, and template literal types that take a string apart.`,
    `The lesson Typing Promises and async/await, for AbortSignal.`,
    `The lesson Error Handling Patterns, for Result types and causes.`
  ],
  commonMistakes: [
    `Trusting response.json() because the variable next to it has a type.`,
    `Expecting fetch to reject on a 404 or 500.`,
    `Putting values into a path without encoding them, or forgetting that two dots survive the encoding.`,
    `Parsing the body of a 204 as JSON.`,
    `Annotating the endpoint table with a general type and losing all literal types.`,
    `Clearing the time limit when the headers arrive, although the body can stall too.`,
    `Repeating a POST after a timeout as if nothing could have happened.`
  ],
  bestPractices: [
    `Keep addresses in one table and derive names, parameters, bodies and replies from it.`,
    `Pair every reply type with a decoder that checks it.`,
    `Return offline, timeout, status and shape as separate kinds of problems.`,
    `Pass the sending function in as a setting, and give fakes real Response objects.`,
    `Run at least one test over a real connection to a local server on port 0.`,
    `Take extra headers and secrets from the application and its environment, never from the source of the client.`,
    `Accept unknown fields in replies and reject missing or wrong ones.`
  ],
  faq: [
    {
      question: `Should I write a client like this or generate one?`,
      answer: `If the backend publishes an OpenAPI description, a generator saves you the table. Check whether the generated code validates replies at run time, since many only produce types. For small or undocumented APIs a table by hand is quick and pleasant to work with.`
    },
    {
      question: `Does this client work in the browser?`,
      answer: `The files decode.ts, endpoints.ts and client.ts use nothing from Node, so yes, in all browsers that know AbortSignal.timeout. Only the test server needs Node.`
    },
    {
      question: `Why not simply use axios?`,
      answer: `You can. It gives you a time limit, interceptors and rejection on error statuses. The typing problem stays the same: axios.get<Plot> is a claim about the data as well, and a decoder is just as useful there.`
    },
    {
      question: `Is checking every reply too slow?`,
      answer: `For ordinary replies the check takes a fraction of the time the network needs. If you handle very large lists, measure it first, and then reduce the depth of the check for that one endpoint.`
    }
  ],
  furtherReading: [
    {
      label: `MDN: Using the Fetch API`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch`
    },
    {
      label: `MDN: Response`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/Response`
    },
    {
      label: `MDN: HTTP request methods`,
      url: `https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods`
    },
    {
      label: `TypeScript Handbook: Template Literal Types`,
      url: `https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html`
    },
    {
      label: `TypeScript 4.9 release notes: satisfies`,
      url: `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html`
    },
    {
      label: `Node.js: http.createServer`,
      url: `https://nodejs.org/docs/latest-v20.x/api/http.html#httpcreateserveroptions-requestlistener`
    }
  ],
  related: [
    {
      label: `Typing promises and async/await`,
      path: `/typescript/v1/asyncAndErrors/asyncTyping`,
      lessonId: `async-typing`
    },
    {
      label: `Error handling patterns`,
      path: `/typescript/v1/asyncAndErrors/errorHandlingPatterns`,
      lessonId: `error-handling-patterns`
    },
    {
      label: `Infer type`,
      path: `/typescript/v1/advancedTypes/inferType`,
      lessonId: `infer-type`
    },
    {
      label: `Project: schema validator`,
      path: `/typescript/v1/projects/projectSchemaValidator`,
      lessonId: `project-schema-validator`
    }
  ],
  previous: {
    label: `TypeScript with Angular`,
    path: `/typescript/v1/typescriptInPractice/typescriptWithAngular`,
    lessonId: `typescript-with-angular`
  },
  next: {
    label: `Project: schema validator`,
    path: `/typescript/v1/projects/projectSchemaValidator`,
    lessonId: `project-schema-validator`
  },
  topics: [
    {
      heading: `1. Describe the API in one table`,
      level: `beginner`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `1.1 What plain fetch does not tell you`,
          level: `beginner`
        },
        {
          heading: `1.2 The reply type lives in a decoder`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Paths that know their parameters`,
      level: `intermediate`,
      estimatedWords: 490,
      subtopics: [
        {
          heading: `2.1 Values that would change the address`,
          level: `intermediate`
        },
        {
          heading: `2.2 Filters as a typed query`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. Sending a request`,
      level: `intermediate`,
      estimatedWords: 485,
      subtopics: [
        {
          heading: `3.1 A body type for each endpoint`,
          level: `intermediate`
        },
        {
          heading: `3.2 Arguments only where they are needed`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Reading the reply`,
      level: `intermediate`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `4.1 A handful of small decoders`,
          level: `intermediate`
        },
        {
          heading: `4.2 Replies without a body`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Failures as part of the reply`,
      level: `advanced`,
      estimatedWords: 715,
      subtopics: [
        {
          heading: `5.1 When fetch rejects and when it does not`,
          level: `intermediate`
        },
        {
          heading: `5.2 A time limit next to the caller's signal`,
          level: `advanced`
        },
        {
          heading: `5.3 Which requests may be repeated`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Testing without the real server`,
      level: `advanced`,
      estimatedWords: 452,
      subtopics: [
        {
          heading: `6.1 A fake with routes`,
          level: `intermediate`
        },
        {
          heading: `6.2 A real server for the last mile`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `The allotment client, assembled`,
  exerciseCount: 4,
  interviewCount: 5
};
