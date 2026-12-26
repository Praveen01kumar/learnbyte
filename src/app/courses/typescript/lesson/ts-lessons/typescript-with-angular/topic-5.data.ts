import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. HttpClient: a type argument is not a check`,
  level: `intermediate`,
  paragraphs: [
    `http.get<Reading[]>('/readings') looks like a contract with the server. It is a note to yourself. HttpClient parses the JSON and hands it over; T appears only in the return type, and nothing compares it with the data. If the server renames a field, your code compiles and fails far away from the request.`,
    `Without the argument you get Observable<Object>, which at least does not pretend. The honest version is get<unknown> followed by map with a function that looks at the data and returns your type or throws. From that point on the type is true, and errors turn up in the one place that knows about the server.`,
    `You will not do this for every request in every project. Where client and server are generated from the same schema and shipped together, the claim is well founded. For anything else, a parser of ten lines is cheap.`
  ],
  analogy: `You ask a stranger to bring you a box of screws and write "screws" on the receipt before you have looked inside. The word on the receipt has no effect on the contents.`,
  wrongCode: `import { HttpClient, HttpHandler, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';

interface Reading {
  station: string;
  rainMm: number;
}

class FakeServer implements HttpHandler {
  handle() {
    return of(new HttpResponse({ body: { station: 'Moor', rain_mm: 12 } }));
  }
}

const http = new HttpClient(new FakeServer());
http.get<Reading>('/api/reading').subscribe((reading) => console.log(reading.rainMm.toFixed(1)));`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
  code: `import { HttpClient, HttpHandler, HttpResponse } from '@angular/common/http';
import { map, of } from 'rxjs';

interface Reading {
  station: string;
  rainMm: number;
}

function parseReading(body: unknown): Reading {
  if (typeof body === 'object' && body !== null && 'station' in body && 'rain_mm' in body) {
    const { station, rain_mm: rainMm } = body;
    if (typeof station === 'string' && typeof rainMm === 'number') return { station, rainMm };
  }
  throw new Error(\`Not a reading: \${JSON.stringify(body)}\`);
}

class FakeServer implements HttpHandler {
  constructor(private readonly body: object) {}
  handle() {
    return of(new HttpResponse({ body: this.body }));
  }
}

for (const body of [{ station: 'Moor', rain_mm: 12 }, { error: 'maintenance' }]) {
  const http = new HttpClient(new FakeServer(body));
  http.get<unknown>('/api/reading').pipe(map(parseReading)).subscribe({
    next: (reading) => console.log(reading.station, reading.rainMm.toFixed(1)),
    error: (error: unknown) => console.log(error instanceof Error ? error.message : 'failed'),
  });
}`,
  compilerResult: `No errors.`,
  output: `Moor 12.0
Not a reading: {"error":"maintenance"}`,
  note: `The error callback of subscribe is typed any by RxJS. Annotate the parameter as unknown yourself, and narrow it with instanceof HttpErrorResponse for failed requests.`,
  mistakes: [
    `Putting Date into the response interface. JSON has no dates; what arrives is a string, and getTime will not exist.`,
    `Passing a type argument together with responseType: 'text'. That overload is not generic, because the result is always a string, and you get a long "No overload matches" error.`
  ],
  edgeCases: [
    `Options such as observe: 'response' change the return type to Observable<HttpResponse<T>>. The literal must reach the call as a literal. An options object stored in a variable first needs as const.`
  ],
  subsections: [
    {
      heading: `5.1 Types that flow through RxJS operators`,
      level: `intermediate`,
      paragraphs: [
        `A pipe is a chain of functions, and each operator takes the output type of the previous one. Annotate nothing and hover from time to time. When the type goes wrong, split the pipe into consts and look for the first one that surprises you.`,
        `Two operators deserve attention. filter keeps the type unless its callback is a type predicate; in TypeScript 5.0 you write the predicate yourself. And catchError adds the type of its replacement to a union, so of([]) after a string[] stream is fine, while of(null) spreads null to everybody downstream.`
      ],
      analogy: `On an assembly line each station gets what the previous one put down. If one station starts putting down empty trays, every station after it has to expect them.`,
      wrongCode: `import { filter, from, map } from 'rxjs';

const scans = from(['kite', undefined, 'spool']);

scans
  .pipe(
    filter((scan) => scan !== undefined),
    map((scan) => scan.length),
  )
  .subscribe((length) => console.log(length));`,
      compilerError: `index.ts(8,19): error TS18048: 'scan' is possibly 'undefined'.`,
      code: `import { catchError, filter, from, map, Observable, of, switchMap, throwError } from 'rxjs';

const isPresent = <T>(value: T | null | undefined): value is T => value !== null && value !== undefined;

function suggestions(term: string): Observable<string[]> {
  if (term === 'zz') return throwError(() => new Error('no such shelf'));
  return of([\`\${term} rope\`, \`\${term} hook\`]);
}

from(['boat', undefined, 'zz', 'tent'])
  .pipe(
    filter(isPresent),
    switchMap((term) => suggestions(term).pipe(catchError(() => of<string[]>([])))),
    map((names) => names.length === 0 ? 'nothing found' : names.join(' / ')),
  )
  .subscribe((line) => console.log(line));`,
      compilerResult: `No errors.`,
      output: `boat rope / boat hook
nothing found
tent rope / tent hook`,
      note: `The catchError sits inside switchMap on purpose. Outside, the first failed search would end the whole stream, and "tent" would never be looked up.`
    },
    {
      heading: `5.2 The null in the async pipe`,
      level: `intermediate`,
      paragraphs: [
        `The async pipe subscribes for you and returns the latest value. Before the first value there is nothing to return, so its type is T | null. Strict templates pass that null on, and [stops]="stops$ | async" fails for an input that expects an array.`,
        `Do not widen the input for that. Deal with the null where it arises: with *ngIf and as, or with ?? [] in the binding. A view model, one observable that combines everything the template needs, leaves you with a single null to handle.`
      ],
      analogy: `You have ordered a newspaper subscription. Until the first morning the letterbox is empty, and that is not a mistake of the postman. You just need a plan for the first breakfast.`,
      wrongCode: `import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'app-night-bus',
  standalone: true,
  imports: [AsyncPipe],
  template: \`<p>{{ (route$ | async).stops.length }} stops</p>\`,
})
export class NightBusComponent {
  route$ = of({ line: 'N4', stops: ['Quay', 'Mill'] });
}`,
      compilerError: `index.ts(9,37): error TS2531: Object is possibly 'null'.`,
      code: `import { AsyncPipe, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { combineLatest, map, of } from 'rxjs';

@Component({
  selector: 'app-night-bus',
  standalone: true,
  imports: [AsyncPipe, NgIf],
  template: \`<p *ngIf="view$ | async as view">{{ view.line }}: {{ view.count }} stops, {{ view.delay }} min late</p>\`,
})
class NightBusComponent {
  private readonly route$ = of({ line: 'N4', stops: ['Quay', 'Mill'] });
  private readonly delay$ = of(3);

  protected readonly view$ = combineLatest([this.route$, this.delay$]).pipe(
    map(([route, delay]) => ({ line: route.line, count: route.stops.length, delay })),
  );
}

document.body.innerHTML = '<app-night-bus></app-night-bus>';
bootstrapApplication(NightBusComponent).then(() => console.log(document.querySelector('p')?.textContent));`,
      compilerResult: `No errors.`,
      output: `Angular is running in development mode.
N4: 2 stops, 3 min late`,
      note: `*ngIf hides the element for every falsy value. A stream of numbers that emits 0 would vanish, while an object like view is always truthy.`
    }
  ]
};
