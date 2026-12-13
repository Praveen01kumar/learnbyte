import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subject, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, filter, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { Recipe, RecipeApiService } from './recipe-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Recipe search</h1>
    <input type="search" placeholder="Try &quot;le&quot; or &quot;mi&quot; (or boom)" (input)="terms$.next($any($event.target).value)" />

    <p class="state" *ngIf="loading">Searching...</p>
    <p class="error" *ngIf="error">{{ error }}</p>

    <ul *ngIf="results$ | async as results">
      <li *ngFor="let r of results; trackBy: byId">{{ r.name }} <small>({{ r.minutes }} min)</small></li>
      <li *ngIf="results.length === 0" class="none">No recipes match.</li>
    </ul>
    <p class="count">Requests sent: {{ requests }}</p>
  `
})
export class SearchComponent implements OnDestroy {
  terms$ = new Subject<string>();
  loading = false;
  error = '';
  requests = 0;
  private destroy$ = new Subject<void>();

  results$: Observable<Recipe[]> = this.terms$.pipe(
    map((t) => t.trim()),
    debounceTime(300),            // wait until the user pauses typing
    distinctUntilChanged(),       // skip if the text did not really change
    filter((t) => t.length >= 2), // ignore single letters
    tap(() => { this.loading = true; this.error = ''; this.requests++; }),
    switchMap((t) =>
      this.api.search(t).pipe(
        // Catch inside switchMap so one failure does not kill the whole stream.
        catchError((err: Error) => { this.error = err.message; return of([] as Recipe[]); })
      )
    ),
    tap(() => (this.loading = false)),
    takeUntil(this.destroy$)
  );

  constructor(private api: RecipeApiService) {}

  byId(_i: number, r: Recipe): number {
    return r.id;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
