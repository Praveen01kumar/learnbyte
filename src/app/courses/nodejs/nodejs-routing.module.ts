import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NodejsDashboardComponent } from './dashboard/dashboard.component';
import { NodejsIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, nodeTopics, routeConfig } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { NodejsArchitectureComponent } from './lesson/architecture/architecture.component';
import { CoreModulesComponent } from './lesson/core-modules/core-modules.component';
import { FsComponent } from './lesson/fs/fs.component';
import { HttpComponent } from './lesson/http/http.component';
import { HttpsComponent } from './lesson/https/https.component';
import { PathComponent } from './lesson/path/path.component';
import { UtilComponent } from './lesson/util/util.component';
import { EventsComponent } from './lesson/events/events.component';
import { CryptoComponent } from './lesson/crypto/crypto.component';
import { OsComponent } from './lesson/os/os.component';
import { ChildProcessesComponent } from './lesson/child-processes/child-processes.component';
import { AssertComponent } from './lesson/assert/assert.component';
import { DnsComponent } from './lesson/dns/dns.component';
import { QuerystringComponent } from './lesson/querystring/querystring.component';
import { UrlComponent } from './lesson/url/url.component';
import { ZlibComponent } from './lesson/zlib/zlib.component';
import { TimersComponent } from './lesson/timers/timers.component';
import { BufferComponent } from './lesson/buffer/buffer.component';
import { VmComponent } from './lesson/vm/vm.component';
import { AsyncHooksComponent } from './lesson/async-hooks/async-hooks.component';
import { NpmModulesComponent } from './lesson/npm-modules/npm-modules.component';
import { CliCommandsComponent } from './lesson/cli-commands/cli-commands.component';
import { CommunityModulesComponent } from './lesson/community-modules/community-modules.component';
import { NodejsExpressComponent } from './lesson/express/express.component';
import { SocketIoComponent } from './lesson/socket-io/socket-io.component';
import { NodejsRequestComponent } from './lesson/request/request.component';
import { AsyncComponent } from './lesson/async/async.component';
import { LodashComponent } from './lesson/lodash/lodash.component';
import { NodejsMongooseComponent } from './lesson/mongoose/mongoose.component';
import { MysqlComponent } from './lesson/mysql/mysql.component';
import { EventEmitterComponent } from './lesson/event-emitter/event-emitter.component';
import { EventDrivenComponent } from './lesson/event-driven/event-driven.component';
import { EventemitterClassComponent } from './lesson/eventemitter-class/eventemitter-class.component';
import { StreamsComponent } from './lesson/streams/streams.component';
import { ToStreamsComponent } from './lesson/to-streams/to-streams.component';
import { FromStreamsComponent } from './lesson/from-streams/from-streams.component';
import { WritingToStreamsComponent } from './lesson/writing-to-streams/writing-to-streams.component';
import { PipingStreamsComponent } from './lesson/piping-streams/piping-streams.component';
import { NodejsAuthenticationComponent } from './lesson/authentication/authentication.component';
import { CrossSiteComponent } from './lesson/cross-site/cross-site.component';
import { EncryptionComponent } from './lesson/encryption/encryption.component';
import { NodejsBestPracticesComponent } from './lesson/best-practices/best-practices.component';
import { NodejsSecurityComponent } from './lesson/security/security.component';
import { NodejsAuthorizationComponent } from './lesson/authorization/authorization.component';
import { InputValidationComponent } from './lesson/input-validation/input-validation.component';
import { SecureCommunicationComponent } from './lesson/secure-communication/secure-communication.component';
import { HelmetJsComponent } from './lesson/helmet-js/helmet-js.component';
import { ApisComponent } from './lesson/apis/apis.component';
import { RestfulApisComponent } from './lesson/restful-apis/restful-apis.component';
import { CreatingApisComponent } from './lesson/creating-apis/creating-apis.component';
import { HandlingHttpMethodsComponent } from './lesson/handling-http-methods/handling-http-methods.component';
import { RestApiDesignComponent } from './lesson/rest-api-design/rest-api-design.component';
import { EmailComponent } from './lesson/email/email.component';
import { HandlingEmailComponent } from './lesson/handling-email/handling-email.component';
import { AsynchronousComponent } from './lesson/asynchronous/asynchronous.component';
import { AsynchronousProgrammingComponent } from './lesson/asynchronous-programming/asynchronous-programming.component';
import { NodejsCallbacksComponent } from './lesson/callbacks/callbacks.component';
import { NodejsPromisesComponent } from './lesson/promises/promises.component';
import { NodejsAsyncAwaitComponent } from './lesson/async-await/async-await.component';
import { ExperimentalComponent } from './lesson/experimental/experimental.component';
import { WorkerThreadsComponent } from './lesson/worker-threads/worker-threads.component';
import { WebDevelopmentComponent } from './lesson/web-development/web-development.component';
import { NodejsRoutingComponent } from './lesson/routing/routing.component';
import { NodejsMiddlewareComponent } from './lesson/middleware/middleware.component';
import { TemplateEnginesComponent } from './lesson/template-engines/template-engines.component';
import { AuthenticationAndAuthorizationComponent } from './lesson/authentication-and-authorization/authentication-and-authorization.component';
import { NodejsPerformanceOptimizationComponent } from './lesson/performance-optimization/performance-optimization.component';
import { ProfilingComponent } from './lesson/profiling/profiling.component';
import { NodejsCachingComponent } from './lesson/caching/caching.component';
import { LoadBalancingComponent } from './lesson/load-balancing/load-balancing.component';
import { ScalingComponent } from './lesson/scaling/scaling.component';
import { AdvancedComponent } from './lesson/advanced/advanced.component';
import { ClusterModuleComponent } from './lesson/cluster-module/cluster-module.component';
import { AddonsComponent } from './lesson/addons/addons.component';
import { NodejsErrorHandlingComponent } from './lesson/error-handling/error-handling.component';
import { AdditionalComponent } from './lesson/additional/additional.component';
import { GlobalsComponent } from './lesson/globals/globals.component';
import { JsEnvComponent } from './lesson/js-env/js-env.component';
import { StabilityIndexComponent } from './lesson/stability-index/stability-index.component';
import { DeprecatedApisComponent } from './lesson/deprecated-apis/deprecated-apis.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: NodejsDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: nodeTopics?.intro,
                children: [
                    { path: routeConfig?.empty, component: NodejsIntroComponent },
                    { path: nodeTopics?.architecture, component: NodejsArchitectureComponent },
                ],
            },
            {
                path: nodeTopics?.core_modules,
                children: [
                    { path: routeConfig?.empty, component: CoreModulesComponent },
                    { path: nodeTopics?.fs, component: FsComponent },
                    { path: nodeTopics?.http, component: HttpComponent },
                    { path: nodeTopics?.https, component: HttpsComponent },
                    { path: nodeTopics?.path, component: PathComponent },
                    { path: nodeTopics?.util, component: UtilComponent },
                    { path: nodeTopics?.events, component: EventsComponent },
                    { path: nodeTopics?.crypto, component: CryptoComponent },
                    { path: nodeTopics?.os, component: OsComponent },
                    { path: nodeTopics?.child_processes, component: ChildProcessesComponent },
                    { path: nodeTopics?.assert, component: AssertComponent },
                    { path: nodeTopics?.dns, component: DnsComponent },
                    { path: nodeTopics?.querystring, component: QuerystringComponent },
                    { path: nodeTopics?.url, component: UrlComponent },
                    { path: nodeTopics?.zlib, component: ZlibComponent },
                    { path: nodeTopics?.timers, component: TimersComponent },
                    { path: nodeTopics?.buffer, component: BufferComponent },
                    { path: nodeTopics?.vm, component: VmComponent },
                    { path: nodeTopics?.async_hooks, component: AsyncHooksComponent },
                ],
            },
            {
                path: nodeTopics?.npm_modules,
                children: [
                    { path: routeConfig?.empty, component: NpmModulesComponent },
                    { path: nodeTopics?.cli_commands, component: CliCommandsComponent },
                ],
            },
            {
                path: nodeTopics?.community_modules,
                children: [
                    { path: routeConfig?.empty, component: CommunityModulesComponent },
                    { path: nodeTopics?.express, component: NodejsExpressComponent },
                    { path: nodeTopics?.socket_io, component: SocketIoComponent },
                    { path: nodeTopics?.request, component: NodejsRequestComponent },
                    { path: nodeTopics?.async, component: AsyncComponent },
                    { path: nodeTopics?.lodash, component: LodashComponent },
                    { path: nodeTopics?.mongoose, component: NodejsMongooseComponent },
                    { path: nodeTopics?.mysql, component: MysqlComponent },
                ],
            },
            {
                path: nodeTopics?.event_emitter,
                children: [
                    { path: routeConfig?.empty, component: EventEmitterComponent },
                    { path: nodeTopics?.event_driven, component: EventDrivenComponent },
                    { path: nodeTopics?.eventemitter_class, component: EventemitterClassComponent },
                ],
            },
            {
                path: nodeTopics?.streams,
                children: [
                    { path: routeConfig?.empty, component: StreamsComponent },
                    { path: nodeTopics?.to_streams, component: ToStreamsComponent },
                    { path: nodeTopics?.from_streams, component: FromStreamsComponent },
                    { path: nodeTopics?.writing_to_streams, component: WritingToStreamsComponent },
                    { path: nodeTopics?.piping_streams, component: PipingStreamsComponent },
                ],
            },
            {
                path: nodeTopics?.security,
                children: [
                    { path: routeConfig?.empty, component: NodejsSecurityComponent },
                    { path: nodeTopics?.best_practices, component: NodejsBestPracticesComponent },
                    { path: nodeTopics?.encryption, component: EncryptionComponent },
                    { path: nodeTopics?.cross_site, component: CrossSiteComponent },
                    { path: nodeTopics?.authentication, component: NodejsAuthenticationComponent },
                    { path: nodeTopics?.authorization, component: NodejsAuthorizationComponent },
                    { path: nodeTopics?.input_validation, component: InputValidationComponent },
                    { path: nodeTopics?.secure_communication, component: SecureCommunicationComponent },
                    { path: nodeTopics?.helmet_js, component: HelmetJsComponent },
                ],
            },
            {
                path: nodeTopics?.apis,
                children: [
                    { path: routeConfig?.empty, component: ApisComponent },
                    { path: nodeTopics?.restful_apis, component: RestfulApisComponent },
                    { path: nodeTopics?.creating_apis, component: CreatingApisComponent },
                    { path: nodeTopics?.handling_http_methods, component: HandlingHttpMethodsComponent },
                    { path: nodeTopics?.rest_api_design, component: RestApiDesignComponent },
                ],
            },
            {
                path: nodeTopics?.email,
                children: [
                    { path: routeConfig?.empty, component: EmailComponent },
                    { path: nodeTopics?.handling_email, component: HandlingEmailComponent },
                ],
            },
            {
                path: nodeTopics?.asynchronous_programming,
                children: [
                    { path: routeConfig?.empty, component: AsynchronousProgrammingComponent },
                    { path: nodeTopics?.asynchronous, component: AsynchronousComponent },
                    { path: nodeTopics?.callbacks, component: NodejsCallbacksComponent },
                    { path: nodeTopics?.promises, component: NodejsPromisesComponent },
                    { path: nodeTopics?.async_await, component: NodejsAsyncAwaitComponent },
                ],
            },
            {
                path: nodeTopics?.experimental,
                children: [
                    { path: routeConfig?.empty, component: ExperimentalComponent },
                    { path: nodeTopics?.worker_threads, component: WorkerThreadsComponent },
                ],
            },
            {
                path: nodeTopics?.web_development,
                children: [
                    { path: routeConfig?.empty, component: WebDevelopmentComponent },
                    { path: nodeTopics?.routing, component: NodejsRoutingComponent },
                    { path: nodeTopics?.middleware, component: NodejsMiddlewareComponent },
                    { path: nodeTopics?.template_engines, component: TemplateEnginesComponent },
                    { path: nodeTopics?.authentication_and_authorization, component: AuthenticationAndAuthorizationComponent },
                ],
            },
            {
                path: nodeTopics?.performance_optimization,
                children: [
                    { path: routeConfig?.empty, component: NodejsPerformanceOptimizationComponent },
                    { path: nodeTopics?.profiling, component: ProfilingComponent },
                    { path: nodeTopics?.caching, component: NodejsCachingComponent },
                    { path: nodeTopics?.load_balancing, component: LoadBalancingComponent },
                    { path: nodeTopics?.scaling, component: ScalingComponent },
                ],
            },
            {
                path: nodeTopics?.advanced,
                children: [
                    { path: routeConfig?.empty, component: AdvancedComponent },
                    { path: nodeTopics?.cluster_module, component: ClusterModuleComponent },
                    { path: nodeTopics?.addons, component: AddonsComponent },
                    { path: nodeTopics?.error_handling, component: NodejsErrorHandlingComponent },
                ],
            },
            {
                path: nodeTopics?.additional,
                children: [
                    { path: routeConfig?.empty, component: AdditionalComponent },
                    { path: nodeTopics?.globals, component: GlobalsComponent },
                    { path: nodeTopics?.js_env, component: JsEnvComponent },
                    { path: nodeTopics?.stability_index, component: StabilityIndexComponent },
                    { path: nodeTopics?.deprecated_apis, component: DeprecatedApisComponent },
                ],
            },
        ],
        data: { courceData: courceRoute?.nodejs }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class NodeJsRoutingModule { }
