import { courceRoute } from 'src/app/shared/const/const';
import { RunMode } from '../enums/playground.enums';
import { IPlaygroundSubject } from '../interfaces/subject.interface';

export const PLAYGROUND_SUBJECTS: IPlaygroundSubject[] = [
  {
    id: courceRoute.javascript, name: 'JavaScript', icon: 'assets/cource/javascript.webp', color: '#f7df1e', mode: RunMode.Worker,
    description: 'Console programs and live web pages (HTML, CSS and JavaScript).',
    types: ['node.d.ts']
  },
  {
    id: courceRoute.typescript, name: 'TypeScript', icon: 'assets/cource/typescript.webp', color: '#3178c6', mode: RunMode.Worker,
    description: 'Full type checking in the editor, compiled and run on every click.',
    types: ['node.d.ts']
  },
  {
    id: courceRoute.angular, name: 'Angular', icon: 'assets/cource/angular.webp', color: '#e23237', mode: RunMode.Frame,
    description: 'Components, services, forms and RxJS rendered in a live preview.',
    types: ['rxjs.d.ts', 'angular.d.ts']
  },
  {
    id: courceRoute.nodejs, name: 'NodeJs', icon: 'assets/cource/nodejs.webp', color: '#539e43', mode: RunMode.Worker,
    description: 'fs, streams, events, http and more on an in-browser Node runtime.',
    types: ['node.d.ts']
  },
  {
    id: courceRoute.expressjs, name: 'ExpressJs', icon: 'assets/cource/expressjs.webp', color: '#a8b9cc', mode: RunMode.Worker,
    description: 'Routes, middleware and REST APIs with a built-in HTTP client.',
    types: ['node.d.ts', 'express.d.ts']
  },
  {
    id: courceRoute.sequelize, name: 'Sequelize', icon: 'assets/cource/sequelize.webp', color: '#03afef', mode: RunMode.Worker,
    description: 'Models, queries and associations on an in-memory database.',
    types: ['node.d.ts', 'sequelize.d.ts']
  },
  {
    id: courceRoute.nestjs, name: 'NestJs', icon: 'assets/cource/nestjs.webp', color: '#ea2845', mode: RunMode.Worker,
    description: 'Modules, controllers, providers and pipes with decorators.',
    types: ['node.d.ts', 'express.d.ts', 'rxjs.d.ts', 'nestjs.d.ts']
  }
];

export const DEFAULT_SUBJECT_ID: string = courceRoute.javascript;
