import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { courceRoute, routeConfig } from './shared/const/const';
import { LoginComponent } from './shared/components/login/login.component';
import { NotfoundComponent } from './shared/components/notfound/notfound.component';
import { HomeComponent } from './pages/home/home.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { PostsComponent } from './pages/posts/posts.component';
import { ContactComponent } from './pages/contact/contact.component';
import { PostdetailComponent } from './shared/components/postdetail/postdetail.component';

const routes: Routes = [
  { path: routeConfig?.empty, component: HomeComponent, pathMatch: 'full', data: { title: 'Learnbyte | Learn to Code', description: 'Learn programming with clear, practical courses in Angular, JavaScript, TypeScript, Node.js, and more.', keywords: 'Learnbyte, programming courses, coding tutorials, web development' } },
  { path: routeConfig?.courses, component: CoursesComponent, data: { title: 'Programming Courses | Learnbyte', description: 'Explore programming courses and tutorials for modern web development on Learnbyte.', keywords: 'programming courses, web development, coding tutorials, Learnbyte' } },
  { path: routeConfig?.posts, component: PostsComponent, data: { title: 'Programming Articles | Learnbyte', description: 'Read programming articles, guides, and tutorials on Learnbyte.', keywords: 'programming articles, coding guides, software development, Learnbyte', type: 'website' } },
  { path: routeConfig?.posts + '/:id', component: PostdetailComponent, data: { title: 'Programming Article {id} | Learnbyte', description: 'Read programming article {id} and explore practical software development guidance on Learnbyte.', keywords: 'programming article, software development, coding tutorial, Learnbyte', type: 'article' } },
  { path: routeConfig?.contact, component: ContactComponent, data: { title: 'Contact Learnbyte', description: 'Get in touch with the Learnbyte team.', keywords: 'contact Learnbyte, programming education' } },
  { path: routeConfig?.playground, loadComponent: () => import('./playground/page/playground.component').then(m => m.PlaygroundComponent), data: { title: 'Online Code Playground | Learnbyte', description: 'Write, compile and run JavaScript, TypeScript, Node.js, Express, Sequelize, NestJs and Angular code in your browser with a full editor, console and live preview.', keywords: 'online code playground, TypeScript playground, JavaScript compiler online, Node.js runner, Learnbyte' } },
  { path: courceRoute?.angular, loadChildren: () => import('./courses/angular/angular.module').then(m => m.AngularModule) },
  { path: courceRoute?.javascript, loadChildren: () => import('./courses/javascript/javascript.module').then(m => m.JavascriptModule) },
  { path: courceRoute?.typescript, loadChildren: () => import('./courses/typescript/typescript.module').then(m => m.TypescriptModule) },
  { path: courceRoute?.nodejs, loadChildren: () => import('./courses/nodejs/nodejs.module').then(m => m.NodeJsModule) },
  { path: courceRoute?.nestjs, loadChildren: () => import('./courses/nestjs/nestjs.module').then(m => m.NestJsModule) },
  { path: courceRoute?.sequelize, loadChildren: () => import('./courses/sequelize/sequelize.module').then(m => m.SequelizeModule) },
  { path: courceRoute?.expressjs, loadChildren: () => import('./courses/expressjs/expressjs.module').then(m => m.ExpressModule) },
  { path: routeConfig?.auth, component: LoginComponent, data: { title: 'Sign In | Learnbyte', description: 'Sign in to your Learnbyte account.', robots: 'noindex, nofollow', keywords: 'Learnbyte sign in' } },
  { path: routeConfig?.veiled, component: NotfoundComponent, data: { title: 'Page Not Found | Learnbyte', description: 'The requested Learnbyte page could not be found.', robots: 'noindex, follow', keywords: 'page not found, Learnbyte' } },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
