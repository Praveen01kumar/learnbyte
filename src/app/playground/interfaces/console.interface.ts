import { LogLevel } from '../enums/playground.enums';

export interface IConsoleEntry {
  id: number;
  level: LogLevel;
  text: string;
  /** True when the text was written without a trailing newline (process.stdout.write). */
  partial: boolean;
}
