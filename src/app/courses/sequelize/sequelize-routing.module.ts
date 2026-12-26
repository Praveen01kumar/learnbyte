import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SequelizeDashboardComponent } from './dashboard/dashboard.component';
import { SequelizeIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, seqTopics, routeConfig } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { SequelizeUsageComponent } from './lesson/usage/usage.component';
import { BasicsComponent } from './lesson/basics/basics.component';
import { ModelsComponent } from './lesson/models/models.component';
import { InstancesComponent } from './lesson/instances/instances.component';
import { WorkingWithPromisesComponent } from './lesson/working-with-promises/working-with-promises.component';
import { QueryingComponent } from './lesson/querying/querying.component';
import { QBasicsComponent } from './lesson/q-basics/q-basics.component';
import { FindersComponent } from './lesson/finders/finders.component';
import { ScopeComponent } from './lesson/scope/scope.component';
import { PaginationComponent } from './lesson/pagination/pagination.component';
import { QueryTypesComponent } from './lesson/query-types/query-types.component';
import { RawQueriesComponent } from './lesson/raw-queries/raw-queries.component';
import { AggregatingComponent } from './lesson/aggregating/aggregating.component';
import { PluginsComponent } from './lesson/plugins/plugins.component';
import { ModelDefinitionComponent } from './lesson/model-definition/model-definition.component';
import { SequelizeDataTypesComponent } from './lesson/data-types/data-types.component';
import { ValidationComponent } from './lesson/validation/validation.component';
import { MdHooksComponent } from './lesson/md-hooks/md-hooks.component';
import { DefaultScopeComponent } from './lesson/default-scope/default-scope.component';
import { ScopesComponent } from './lesson/scopes/scopes.component';
import { CreatingIndexesComponent } from './lesson/creating-indexes/creating-indexes.component';
import { IndexesComponent } from './lesson/indexes/indexes.component';
import { RemovingIndexesComponent } from './lesson/removing-indexes/removing-indexes.component';
import { ModelOptionsComponent } from './lesson/model-options/model-options.component';
import { MdAssociationsComponent } from './lesson/md-associations/md-associations.component';
import { MigrationsComponent } from './lesson/migrations/migrations.component';
import { SliUsageComponent } from './lesson/sli-usage/sli-usage.component';
import { ApiComponent } from './lesson/api/api.component';
import { InstanceMethodsComponent } from './lesson/instance-methods/instance-methods.component';
import { SaveComponent } from './lesson/save/save.component';
import { ReloadComponent } from './lesson/reload/reload.component';
import { ValidateComponent } from './lesson/validate/validate.component';
import { DestroyComponent } from './lesson/destroy/destroy.component';
import { IncrementComponent } from './lesson/increment/increment.component';
import { UpdateComponent } from './lesson/update/update.component';
import { DecrementComponent } from './lesson/decrement/decrement.component';
import { HooksComponent } from './lesson/hooks/hooks.component';
import { SequelizeLifecycleHooksComponent } from './lesson/lifecycle-hooks/lifecycle-hooks.component';
import { ModelHooksComponent } from './lesson/model-hooks/model-hooks.component';
import { InstanceHooksComponent } from './lesson/instance-hooks/instance-hooks.component';
import { AssociationsComponent } from './lesson/associations/associations.component';
import { OOAssociationsComponent } from './lesson/o-o-associations/o-o-associations.component';
import { OMAssociationsComponent } from './lesson/o-m-associations/o-m-associations.component';
import { MNAssociationsComponent } from './lesson/m-n-associations/m-n-associations.component';
import { ThroughModelsComponent } from './lesson/through-models/through-models.component';
import { SelfAssociationsComponent } from './lesson/self-associations/self-associations.component';
import { TransactionsComponent } from './lesson/transactions/transactions.component';
import { ExplicitTransactionsComponent } from './lesson/explicit-transactions/explicit-transactions.component';
import { ImplicitTransactionsComponent } from './lesson/implicit-transactions/implicit-transactions.component';
import { ValidationsComponent } from './lesson/validations/validations.component';
import { ValidatorsComponent } from './lesson/validators/validators.component';
import { CustomValidatorsComponent } from './lesson/custom-validators/custom-validators.component';
import { VBasicsComponent } from './lesson/v-basics/v-basics.component';
import { SequelizeConfigurationComponent } from './lesson/configuration/configuration.component';
import { OptionsComponent } from './lesson/options/options.component';
import { SequelizeLoggingComponent } from './lesson/logging/logging.component';
import { SequelizeErrorHandlingComponent } from './lesson/error-handling/error-handling.component';
import { HandlingErrorsComponent } from './lesson/handling-errors/handling-errors.component';
import { ErrorsComponent } from './lesson/errors/errors.component';
import { UtilsComponent } from './lesson/utils/utils.component';
import { HelpersComponent } from './lesson/helpers/helpers.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: SequelizeDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: seqTopics?.intro,
                children: [
                    { path: routeConfig?.empty, component: SequelizeIntroComponent },
                    { path: seqTopics?.usage, component: SequelizeUsageComponent },
                ],
            },
            {
                path: seqTopics?.basics,
                children: [
                    { path: routeConfig?.empty, component: BasicsComponent },
                    { path: seqTopics?.models, component: ModelsComponent },
                    { path: seqTopics?.instances, component: InstancesComponent },
                    { path: seqTopics?.working_with_promises, component: WorkingWithPromisesComponent },
                ],
            },
            {
                path: seqTopics?.querying,
                children: [
                    { path: routeConfig?.empty, component: QueryingComponent },
                    { path: seqTopics?.q_basics, component: QBasicsComponent },
                    { path: seqTopics?.finders, component: FindersComponent },
                    { path: seqTopics?.scope, component: ScopeComponent },
                    { path: seqTopics?.aggregating, component: AggregatingComponent },
                    { path: seqTopics?.pagination, component: PaginationComponent },
                    { path: seqTopics?.query_types, component: QueryTypesComponent },
                    { path: seqTopics?.raw_queries, component: RawQueriesComponent },
                    { path: seqTopics?.plugins, component: PluginsComponent },
                ],
            },
            {
                path: seqTopics?.model_definition,
                children: [
                    { path: routeConfig?.empty, component: ModelDefinitionComponent },
                    { path: seqTopics?.data_types, component: SequelizeDataTypesComponent },
                    { path: seqTopics?.validation, component: ValidationComponent },
                    { path: seqTopics?.md_hooks, component: MdHooksComponent },
                    { path: seqTopics?.default_scope, component: DefaultScopeComponent },
                    { path: seqTopics?.scopes, component: ScopesComponent },
                    { path: seqTopics?.indexes, component: IndexesComponent },
                    { path: seqTopics?.creating_indexes, component: CreatingIndexesComponent },
                    { path: seqTopics?.removing_indexes, component: RemovingIndexesComponent },
                    { path: seqTopics?.model_options, component: ModelOptionsComponent },
                    { path: seqTopics?.md_associations, component: MdAssociationsComponent },
                ],
            },
            {
                path: seqTopics?.migrations,
                children: [
                    { path: routeConfig?.empty, component: MigrationsComponent },
                    { path: seqTopics?.sli_usage, component: SliUsageComponent },
                    { path: seqTopics?.api, component: ApiComponent },
                ],
            },
            {
                path: seqTopics?.instance_methods,
                children: [
                    { path: routeConfig?.empty, component: InstanceMethodsComponent },
                    { path: seqTopics?.save, component: SaveComponent },
                    { path: seqTopics?.reload, component: ReloadComponent },
                    { path: seqTopics?.validate, component: ValidateComponent },
                    { path: seqTopics?.update, component: UpdateComponent },
                    { path: seqTopics?.destroy, component: DestroyComponent },
                    { path: seqTopics?.increment, component: IncrementComponent },
                    { path: seqTopics?.decrement, component: DecrementComponent },
                ],
            },
            {
                path: seqTopics?.hooks,
                children: [
                    { path: routeConfig?.empty, component: HooksComponent },
                    { path: seqTopics?.lifecycle_hooks, component: SequelizeLifecycleHooksComponent },
                    { path: seqTopics?.instance_hooks, component: InstanceHooksComponent },
                    { path: seqTopics?.model_hooks, component: ModelHooksComponent },
                ],
            },
            {
                path: seqTopics?.associations,
                children: [
                    { path: routeConfig?.empty, component: AssociationsComponent },
                    { path: seqTopics?.o_o_associations, component: OOAssociationsComponent },
                    { path: seqTopics?.o_m_associations, component: OMAssociationsComponent },
                    { path: seqTopics?.m_n_associations, component: MNAssociationsComponent },
                    { path: seqTopics?.through_models, component: ThroughModelsComponent },
                    { path: seqTopics?.self_associations, component: SelfAssociationsComponent },
                ],
            },
            {
                path: seqTopics?.transactions,
                children: [
                    { path: routeConfig?.empty, component: TransactionsComponent },
                    { path: seqTopics?.implicit_transactions, component: ImplicitTransactionsComponent },
                    { path: seqTopics?.explicit_transactions, component: ExplicitTransactionsComponent },
                ],
            },
            {
                path: seqTopics?.validations,
                children: [
                    { path: routeConfig?.empty, component: ValidationsComponent },
                    { path: seqTopics?.v_basics, component: VBasicsComponent },
                    { path: seqTopics?.validators, component: ValidatorsComponent },
                    { path: seqTopics?.custom_validators, component: CustomValidatorsComponent },
                ],
            },
            {
                path: seqTopics?.configuration,
                children: [
                    { path: routeConfig?.empty, component: SequelizeConfigurationComponent },
                    { path: seqTopics?.options, component: OptionsComponent },
                    { path: seqTopics?.logging, component: SequelizeLoggingComponent },
                ],
            },
            {
                path: seqTopics?.error_handling,
                children: [
                    { path: routeConfig?.empty, component: SequelizeErrorHandlingComponent },
                    { path: seqTopics?.handling_errors, component: HandlingErrorsComponent },
                    { path: seqTopics?.errors, component: ErrorsComponent },
                ],
            },
            {
                path: seqTopics?.utils,
                children: [
                    { path: routeConfig?.empty, component: UtilsComponent },
                    { path: seqTopics?.helpers, component: HelpersComponent },
                ],
            },
        ],
        data: { courceData: courceRoute?.sequelize }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SequelizeRoutingModule { }
