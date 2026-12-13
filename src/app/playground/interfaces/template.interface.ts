import { RunMode, TemplateLevel } from '../enums/playground.enums';

export interface IPlaygroundTemplateMeta {
  id: string;
  title: string;
  description: string;
  level: TemplateLevel;
  mode: RunMode;
  entry: string;
  /** Extra runtime libraries (file names without .js) loaded before the program starts. */
  libs: string[];
  /** Paths relative to the template folder. */
  files: string[];
}

export interface IPlaygroundManifest {
  templates: IPlaygroundTemplateMeta[];
}

export interface IPlaygroundFile {
  path: string;
  content: string;
}

export interface IPlaygroundProject {
  subjectId: string;
  templateId: string;
  mode: RunMode;
  entry: string;
  libs: string[];
  files: IPlaygroundFile[];
}

export interface IStoredProject {
  files: IPlaygroundFile[];
  entry: string;
  openPaths: string[];
  activePath: string;
}
