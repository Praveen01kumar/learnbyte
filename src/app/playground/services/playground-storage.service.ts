import { Injectable } from '@angular/core';
import { STORAGE_PREFIX } from '../const/playground-paths.const';

/** Thin localStorage wrapper that never throws (private mode, quota, blocked storage). */
@Injectable({ providedIn: 'root' })
export class PlaygroundStorageService {
  read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}:${key}`);
      return raw === null ? fallback : JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  write<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}:${key}`, JSON.stringify(value));
    } catch {
      /* storage unavailable: the playground keeps working without persistence */
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}:${key}`);
    } catch {
      /* ignore */
    }
  }
}
