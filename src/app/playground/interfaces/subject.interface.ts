import { RunMode } from '../enums/playground.enums';

export interface IPlaygroundSubject {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  /** Default run mode when a template does not say otherwise. */
  mode: RunMode;
  /** Ambient type declaration files (under assets/playground/types) the editor loads for this subject. */
  types: string[];
}
