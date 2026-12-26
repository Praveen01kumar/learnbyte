import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NestjsDashboardComponent } from './dashboard/dashboard.component';
import { NestjsIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, nestTopics, routeConfig } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { NestjsArchitectureComponent } from './lesson/architecture/architecture.component';
import { CliComponent } from './lesson/cli/cli.component';
import { InstallationComponent } from './lesson/installation/installation.component';
import { UsageComponent } from './lesson/usage/usage.component';
import { SchematicsComponent } from './lesson/schematics/schematics.component';
import { CliRecipesComponent } from './lesson/cli-recipes/cli-recipes.component';
import { GeneratingApplicationsComponent } from './lesson/generating-applications/generating-applications.component';
import { GeneratingLibrariesComponent } from './lesson/generating-libraries/generating-libraries.component';
import { GeneratingResourcesComponent } from './lesson/generating-resources/generating-resources.component';
import { NestjsFundamentalsComponent } from './lesson/fundamentals/fundamentals.component';
import { ControllersComponent } from './lesson/controllers/controllers.component';
import { NestjsProvidersComponent } from './lesson/providers/providers.component';
import { NestjsMiddlewareComponent } from './lesson/middleware/middleware.component';
import { NestjsModulesComponent } from './lesson/modules/modules.component';
import { CustomDecoratorsComponent } from './lesson/custom-decorators/custom-decorators.component';
import { AsyncProvidersComponent } from './lesson/async-providers/async-providers.component';
import { TechniquesComponent } from './lesson/techniques/techniques.component';
import { NestjsAsyncAwaitComponent } from './lesson/async-await/async-await.component';
import { SerializationComponent } from './lesson/serialization/serialization.component';
import { NestjsTestingComponent } from './lesson/testing/testing.component';
import { NestjsErrorHandlingComponent } from './lesson/error-handling/error-handling.component';
import { SecurityComponent } from './lesson/security/security.component';
import { LoggingComponent } from './lesson/logging/logging.component';
import { NestjsConfigurationComponent } from './lesson/configuration/configuration.component';
import { HttpModuleComponent } from './lesson/http-module/http-module.component';
import { GraphqlComponent } from './lesson/graphql/graphql.component';
import { MicroservicesComponent } from './lesson/microservices/microservices.component';
import { MongodbComponent } from './lesson/mongodb/mongodb.component';
import { TypeormComponent } from './lesson/typeorm/typeorm.component';
import { MongooseComponent } from './lesson/mongoose/mongoose.component';
import { SequelizeComponent } from './lesson/sequelize/sequelize.component';
import { RecipesComponent } from './lesson/recipes/recipes.component';
import { NestjsAuthenticationComponent } from './lesson/authentication/authentication.component';
import { AuthorizationComponent } from './lesson/authorization/authorization.component';
import { DatabaseComponent } from './lesson/database/database.component';
import { NestjsFileUploadComponent } from './lesson/file-upload/file-upload.component';
import { SendingEmailsComponent } from './lesson/sending-emails/sending-emails.component';
import { SchedulingTasksComponent } from './lesson/scheduling-tasks/scheduling-tasks.component';
import { CachingComponent } from './lesson/caching/caching.component';
import { DockerComponent } from './lesson/docker/docker.component';
import { NestjsContinuousIntegrationComponent } from './lesson/continuous-integration/continuous-integration.component';
import { BestPracticesComponent } from './lesson/best-practices/best-practices.component';
import { CodeStyleComponent } from './lesson/code-style/code-style.component';
import { PerformanceComponent } from './lesson/performance/performance.component';
import { ScalabilityComponent } from './lesson/scalability/scalability.component';
import { NestjsDependencyInjectionComponent } from './lesson/dependency-injection/dependency-injection.component';
import { ExceptionFiltersComponent } from './lesson/exception-filters/exception-filters.component';
import { PipesComponent } from './lesson/pipes/pipes.component';
import { GuardsComponent } from './lesson/guards/guards.component';
import { NestjsInterceptorsComponent } from './lesson/interceptors/interceptors.component';
import { VersioningComponent } from './lesson/versioning/versioning.component';
import { HybridApplicationsComponent } from './lesson/hybrid-applications/hybrid-applications.component';
import { BpHttpModuleComponent } from './lesson/bp-http-module/bp-http-module.component';
import { WebsocketsComponent } from './lesson/websockets/websockets.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: NestjsDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: nestTopics?.intro,
                children: [
                    { path: routeConfig?.empty, component: NestjsIntroComponent },
                    { path: nestTopics?.architecture, component: NestjsArchitectureComponent },
                ],
            },
            {
                path: nestTopics?.cli,
                children: [
                    { path: routeConfig?.empty, component: CliComponent },
                    { path: nestTopics?.installation, component: InstallationComponent },
                    { path: nestTopics?.usage, component: UsageComponent },
                    { path: nestTopics?.schematics, component: SchematicsComponent },
                    { path: nestTopics?.cli_recipes, component: CliRecipesComponent },
                    { path: nestTopics?.generating_applications, component: GeneratingApplicationsComponent },
                    { path: nestTopics?.generating_libraries, component: GeneratingLibrariesComponent },
                    { path: nestTopics?.generating_resources, component: GeneratingResourcesComponent },
                ],
            },
            {
                path: nestTopics?.fundamentals,
                children: [
                    { path: routeConfig?.empty, component: NestjsFundamentalsComponent },
                    { path: nestTopics?.controllers, component: ControllersComponent },
                    { path: nestTopics?.providers, component: NestjsProvidersComponent },
                    { path: nestTopics?.modules, component: NestjsModulesComponent },
                    { path: nestTopics?.middleware, component: NestjsMiddlewareComponent },
                    { path: nestTopics?.custom_decorators, component: CustomDecoratorsComponent },
                    { path: nestTopics?.async_providers, component: AsyncProvidersComponent },
                ],
            },
            {
                path: nestTopics?.techniques,
                children: [
                    { path: routeConfig?.empty, component: TechniquesComponent },
                    { path: nestTopics?.async_await, component: NestjsAsyncAwaitComponent },
                    { path: nestTopics?.serialization, component: SerializationComponent },
                    { path: nestTopics?.error_handling, component: NestjsErrorHandlingComponent },
                    { path: nestTopics?.testing, component: NestjsTestingComponent },
                    { path: nestTopics?.security, component: SecurityComponent },
                    { path: nestTopics?.logging, component: LoggingComponent },
                    { path: nestTopics?.configuration, component: NestjsConfigurationComponent },
                    { path: nestTopics?.http_module, component: HttpModuleComponent },
                    { path: nestTopics?.graphql, component: GraphqlComponent },
                    { path: nestTopics?.microservices, component: MicroservicesComponent },
                    { path: nestTopics?.mongodb, component: MongodbComponent },
                    { path: nestTopics?.typeorm, component: TypeormComponent },
                    { path: nestTopics?.mongoose, component: MongooseComponent },
                    { path: nestTopics?.sequelize, component: SequelizeComponent },
                ],
            },
            {
                path: nestTopics?.recipes,
                children: [
                    { path: routeConfig?.empty, component: RecipesComponent },
                    { path: nestTopics?.authentication, component: NestjsAuthenticationComponent },
                    { path: nestTopics?.authorization, component: AuthorizationComponent },
                    { path: nestTopics?.database, component: DatabaseComponent },
                    { path: nestTopics?.file_upload, component: NestjsFileUploadComponent },
                    { path: nestTopics?.sending_emails, component: SendingEmailsComponent },
                    { path: nestTopics?.scheduling_tasks, component: SchedulingTasksComponent },
                    { path: nestTopics?.caching, component: CachingComponent },
                    { path: nestTopics?.docker, component: DockerComponent },
                    { path: nestTopics?.continuous_integration, component: NestjsContinuousIntegrationComponent },
                ],
            },
            {
                path: nestTopics?.best_practices,
                children: [
                    { path: routeConfig?.empty, component: BestPracticesComponent },
                    { path: nestTopics?.code_style, component: CodeStyleComponent },
                    { path: nestTopics?.performance, component: PerformanceComponent },
                    { path: nestTopics?.scalability, component: ScalabilityComponent },
                    { path: nestTopics?.dependency_injection, component: NestjsDependencyInjectionComponent },
                    { path: nestTopics?.exception_filters, component: ExceptionFiltersComponent },
                    { path: nestTopics?.pipes, component: PipesComponent },
                    { path: nestTopics?.guards, component: GuardsComponent },
                    { path: nestTopics?.interceptors, component: NestjsInterceptorsComponent },
                    { path: nestTopics?.versioning, component: VersioningComponent },
                    { path: nestTopics?.hybrid_applications, component: HybridApplicationsComponent },
                    { path: nestTopics?.bp_http_module, component: BpHttpModuleComponent },
                    { path: nestTopics?.websockets, component: WebsocketsComponent },
                ],
            },
        ],
        data: { courceData: courceRoute?.nestjs }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class NestJsRoutingModule { }
