import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NestjsDashboardComponent } from './dashboard/dashboard.component';
import { NestJsRoutingModule } from './nestjs-routing.module';
import { NestjsIntroComponent } from './lesson/intro/intro.component';
import { ContentboxComponent } from 'src/app/shared/components/contentbox/contentbox.component';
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
import { NestjsModulesComponent } from './lesson/modules/modules.component';
import { NestjsMiddlewareComponent } from './lesson/middleware/middleware.component';
import { CustomDecoratorsComponent } from './lesson/custom-decorators/custom-decorators.component';
import { AsyncProvidersComponent } from './lesson/async-providers/async-providers.component';
import { TechniquesComponent } from './lesson/techniques/techniques.component';
import { NestjsAsyncAwaitComponent } from './lesson/async-await/async-await.component';
import { SerializationComponent } from './lesson/serialization/serialization.component';
import { NestjsErrorHandlingComponent } from './lesson/error-handling/error-handling.component';
import { NestjsTestingComponent } from './lesson/testing/testing.component';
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

@NgModule({
  declarations: [
    NestjsDashboardComponent,
    NestjsIntroComponent,
    NestjsArchitectureComponent,
    CliComponent,
    InstallationComponent,
    UsageComponent,
    SchematicsComponent,
    CliRecipesComponent,
    GeneratingApplicationsComponent,
    GeneratingLibrariesComponent,
    GeneratingResourcesComponent,
    NestjsFundamentalsComponent,
    ControllersComponent,
    NestjsProvidersComponent,
    NestjsModulesComponent,
    NestjsMiddlewareComponent,
    CustomDecoratorsComponent,
    AsyncProvidersComponent,
    TechniquesComponent,
    NestjsAsyncAwaitComponent,
    SerializationComponent,
    NestjsErrorHandlingComponent,
    NestjsTestingComponent,
    SecurityComponent,
    LoggingComponent,
    NestjsConfigurationComponent,
    HttpModuleComponent,
    GraphqlComponent,
    MicroservicesComponent,
    MongodbComponent,
    TypeormComponent,
    MongooseComponent,
    SequelizeComponent,
    RecipesComponent,
    NestjsAuthenticationComponent,
    AuthorizationComponent,
    DatabaseComponent,
    NestjsFileUploadComponent,
    SendingEmailsComponent,
    SchedulingTasksComponent,
    CachingComponent,
    DockerComponent,
    NestjsContinuousIntegrationComponent,
    BestPracticesComponent,
    CodeStyleComponent,
    PerformanceComponent,
    ScalabilityComponent,
    NestjsDependencyInjectionComponent,
    ExceptionFiltersComponent,
    PipesComponent,
    GuardsComponent,
    NestjsInterceptorsComponent,
    VersioningComponent,
    HybridApplicationsComponent,
    BpHttpModuleComponent,
    WebsocketsComponent,
  ],
  imports: [
    CommonModule,
    NestJsRoutingModule,
    ContentboxComponent
  ]
})
export class NestJsModule { }
