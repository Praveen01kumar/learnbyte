import { Pipe, PipeTransform } from '@angular/core';

// A custom pipe is a class with one method. `pure: true` (the default) means
// Angular only re-runs it when the input value changes, which keeps it cheap.
@Pipe({ name: 'timeAgo', standalone: true })
export class TimeAgoPipe implements PipeTransform {
  transform(value: Date | string | number, now: number = Date.now()): string {
    const seconds = Math.round((now - new Date(value).getTime()) / 1000);
    if (seconds < 45) {
      return 'just now';
    }
    const steps: Array<[number, string]> = [[60, 'minute'], [3600, 'hour'], [86400, 'day']];
    let label = 'minute';
    let size = 60;
    for (const [limit, name] of steps) {
      if (seconds >= limit) {
        label = name;
        size = limit;
      }
    }
    const count = Math.floor(seconds / size);
    return `${count} ${label}${count === 1 ? '' : 's'} ago`;
  }
}
