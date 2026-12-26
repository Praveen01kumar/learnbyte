import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExpressjsDashboardComponent } from './dashboard/dashboard.component';
import { ExpressjsIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, exTopics, routeConfig } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { ArchitectureComponent } from './lesson/architecture/architecture.component';
import { ExpressComponent } from './lesson/express/express.component';
import { ExpressJsonComponent } from './lesson/express-json/express-json.component';
import { ExpressStaticComponent } from './lesson/express-static/express-static.component';
import { ExpressRouterComponent } from './lesson/express-router/express-router.component';
import { ExpressUrlencodedComponent } from './lesson/express-urlencoded/express-urlencoded.component';
import { ApplicationComponent } from './lesson/application/application.component';
import { TheAppComponent } from './lesson/the-app/the-app.component';
import { EventsMountComponent } from './lesson/events-mount/events-mount.component';
import { RequestComponent } from './lesson/request/request.component';
import { TheRequestComponent } from './lesson/the-request/the-request.component';
import { ResponseComponent } from './lesson/response/response.component';
import { TheResponseComponent } from './lesson/the-response/the-response.component';
import { RouterComponent } from './lesson/router/router.component';
import { TheRouterComponent } from './lesson/the-router/the-router.component';
import { MiscellaneousComponent } from './lesson/miscellaneous/miscellaneous.component';
import { CookiesComponent } from './lesson/cookies/cookies.component';
import { FileUploadComponent } from './lesson/file-upload/file-upload.component';
import { MiddlewareComponent } from './lesson/middleware/middleware.component';
import { ScaffoldingComponent } from './lesson/scaffolding/scaffolding.component';
import { TemplateEngineComponent } from './lesson/template-engine/template-engine.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: ExpressjsDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: exTopics?.intro,
                children: [
                    { path: routeConfig?.empty, component: ExpressjsIntroComponent },
                    { path: exTopics?.architecture, component: ArchitectureComponent },
                ]
            },
            {
                path: exTopics?.express,
                children: [
                    { path: routeConfig?.empty, component: ExpressComponent },
                    { path: exTopics?.architecture, component: ArchitectureComponent },
                    { path: exTopics?.express_json, component: ExpressJsonComponent },
                    { path: exTopics?.express_static, component: ExpressStaticComponent },
                    { path: exTopics?.express_router, component: ExpressRouterComponent },
                    { path: exTopics?.express_urlencoded, component: ExpressUrlencodedComponent },
                ],
            },
            {
                path: exTopics?.application,
                children: [
                    { path: routeConfig?.empty, component: ApplicationComponent },
                    { path: exTopics?.the_app, component: TheAppComponent },
                    { path: exTopics?.events_mount, component: EventsMountComponent },
                ],
            },
            {
                path: exTopics?.request,
                children: [
                    { path: routeConfig?.empty, component: RequestComponent },
                    { path: exTopics?.the_request, component: TheRequestComponent },
                ],
            },
            {
                path: exTopics?.response,
                children: [
                    { path: routeConfig?.empty, component: ResponseComponent },
                    { path: exTopics?.the_response, component: TheResponseComponent },
                ],
            },
            {
                path: exTopics?.router,
                children: [
                    { path: routeConfig?.empty, component: RouterComponent },
                    { path: exTopics?.the_router, component: TheRouterComponent },
                ],
            },
            {
                path: exTopics?.miscellaneous,
                children: [
                    { path: routeConfig?.empty, component: MiscellaneousComponent },
                    { path: exTopics?.cookies, component: CookiesComponent },
                    { path: exTopics?.file_upload, component: FileUploadComponent },
                    { path: exTopics?.middleware, component: MiddlewareComponent },
                    { path: exTopics?.scaffolding, component: ScaffoldingComponent },
                    { path: exTopics?.template_engine, component: TemplateEngineComponent },
                ],
            },
        ],
        data: { courceData: courceRoute?.expressjs }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ExpressRoutingModule { }
