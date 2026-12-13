import { Injectable } from '@angular/core';
import { Observable, of, throwError, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export interface Recipe {
  id: number;
  name: string;
  minutes: number;
}

const RECIPES: Recipe[] = [
  { id: 1, name: 'Lentil soup', minutes: 35 },
  { id: 2, name: 'Lemon tart', minutes: 60 },
  { id: 3, name: 'Leek and potato bake', minutes: 50 },
  { id: 4, name: 'Mushroom risotto', minutes: 40 },
  { id: 5, name: 'Mango lassi', minutes: 5 },
  { id: 6, name: 'Miso aubergine', minutes: 25 }
];

// Pretends to be a slow server. Longer queries answer faster, which makes it
// easy to see why switchMap is needed: an older, slower reply must not win.
@Injectable({ providedIn: 'root' })
export class RecipeApiService {
  search(term: string): Observable<Recipe[]> {
    if (term.toLowerCase() === 'boom') {
      return timer(200).pipe(switchMap(() => throwError(() => new Error('Server exploded'))));
    }
    const delayMs = Math.max(100, 700 - term.length * 150);
    return timer(delayMs).pipe(
      map(() => RECIPES.filter((r) => r.name.toLowerCase().includes(term.toLowerCase())))
    );
  }
}
