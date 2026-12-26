import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JavascriptDashboardComponent } from './dashboard/dashboard.component';
import { JavascriptIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, jsTopics, routeConfig } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { ManualsComponent } from './lesson/manuals/manuals.component';
import { CodeEditorsComponent } from './lesson/code-editors/code-editors.component';
import { DeveloperConsoleComponent } from './lesson/developer-console/developer-console.component';
import { FundamentalsComponent } from './lesson/fundamentals/fundamentals.component';
import { HelloWorldComponent } from './lesson/hello-world/hello-world.component';
import { CodeStructureComponent } from './lesson/code-structure/code-structure.component';
import { ModernModeComponent } from './lesson/modern-mode/modern-mode.component';
import { VariablesComponent } from './lesson/variables/variables.component';
import { DataTypesComponent } from './lesson/data-types/data-types.component';
import { InteractionAlertComponent } from './lesson/interaction-alert/interaction-alert.component';
import { TypeConversionsComponent } from './lesson/type-conversions/type-conversions.component';
import { BasicOperatorsComponent } from './lesson/basic-operators/basic-operators.component';
import { ComparisonsComponent } from './lesson/comparisons/comparisons.component';
import { ConditionalBranchingComponent } from './lesson/conditional-branching/conditional-branching.component';
import { LogicalOperatorsComponent } from './lesson/logical-operators/logical-operators.component';
import { NullishComponent } from './lesson/nullish/nullish.component';
import { LoopsComponent } from './lesson/loops/loops.component';
import { SwitchComponent } from './lesson/switch/switch.component';
import { FunctionsComponent } from './lesson/functions/functions.component';
import { ArrowFunctionsComponent } from './lesson/arrow-functions/arrow-functions.component';
import { ExpressionsComponent } from './lesson/expressions/expressions.component';
import { JavaScriptSpecialsComponent } from './lesson/java-script-specials/java-script-specials.component';
import { DebuggingComponent } from './lesson/debugging/debugging.component';
import { CodeQualityComponent } from './lesson/code-quality/code-quality.component';
import { NinjaCodeComponent } from './lesson/ninja-code/ninja-code.component';
import { AutomatedComponent } from './lesson/automated/automated.component';
import { CodingStyleComponent } from './lesson/coding-style/coding-style.component';
import { CommentsComponent } from './lesson/comments/comments.component';
import { PolyfillsComponent } from './lesson/polyfills/polyfills.component';
import { ObjectsComponent } from './lesson/objects/objects.component';
import { ObjectMethodsComponent } from './lesson/object-methods/object-methods.component';
import { BasicsObjectsComponent } from './lesson/basics-objects/basics-objects.component';
import { SymbolTypeComponent } from './lesson/symbol-type/symbol-type.component';
import { ObjectReferencesComponent } from './lesson/object-references/object-references.component';
import { GarbageCollectionComponent } from './lesson/garbage-collection/garbage-collection.component';
import { ConstructorComponent } from './lesson/constructor/constructor.component';
import { OptionalChainingComponent } from './lesson/optional-chaining/optional-chaining.component';
import { PrimitiveConversionComponent } from './lesson/primitive-conversion/primitive-conversion.component';
import { PrimitivesDataTypesComponent } from './lesson/primitives-data-types/primitives-data-types.component';
import { PrimitivesComponent } from './lesson/primitives/primitives.component';
import { NumbersComponent } from './lesson/numbers/numbers.component';
import { StringsComponent } from './lesson/strings/strings.component';
import { ArraysComponent } from './lesson/arrays/arrays.component';
import { ArrayMethodsComponent } from './lesson/array-methods/array-methods.component';
import { IterablesComponent } from './lesson/iterables/iterables.component';
import { MapAndSetComponent } from './lesson/map-and-set/map-and-set.component';
import { WeakmapComponent } from './lesson/weakmap/weakmap.component';
import { ValuesEntriesComponent } from './lesson/values-entries/values-entries.component';
import { DestructuringComponent } from './lesson/destructuring/destructuring.component';
import { DateAndTimeComponent } from './lesson/date-and-time/date-and-time.component';
import { JsonMethodsComponent } from './lesson/json-methods/json-methods.component';
import { AdvancedWorkingComponent } from './lesson/advanced-working/advanced-working.component';
import { RecursionAndStackComponent } from './lesson/recursion-and-stack/recursion-and-stack.component';
import { VariableScopeComponent } from './lesson/variable-scope/variable-scope.component';
import { SpreadSyntaxComponent } from './lesson/spread-syntax/spread-syntax.component';
import { TheOldComponent } from './lesson/the-old/the-old.component';
import { GlobalObjectComponent } from './lesson/global-object/global-object.component';
import { FunctionObjectComponent } from './lesson/function-object/function-object.component';
import { NewFunctionComponent } from './lesson/new-function/new-function.component';
import { SchedulingComponent } from './lesson/scheduling/scheduling.component';
import { DecoratorsComponent } from './lesson/decorators/decorators.component';
import { FunctionBindingComponent } from './lesson/function-binding/function-binding.component';
import { BasicSyntaxComponent } from './lesson/basic-syntax/basic-syntax.component';
import { AdvancedIterationComponent } from './lesson/advanced-iteration/advanced-iteration.component';
import { ArrowRevisitedComponent } from './lesson/arrow-revisited/arrow-revisited.component';
import { ConfigurationComponent } from './lesson/configuration/configuration.component';
import { FlagsAndDescriptorsComponent } from './lesson/flags-and-descriptors/flags-and-descriptors.component';
import { GettersAndSettersComponent } from './lesson/getters-and-setters/getters-and-setters.component';
import { PrototypesComponent } from './lesson/prototypes/prototypes.component';
import { PrototypalComponent } from './lesson/prototypal/prototypal.component';
import { PrototypeComponent } from './lesson/prototype/prototype.component';
import { NativePrototypesComponent } from './lesson/native-prototypes/native-prototypes.component';
import { PrototypeMethodsComponent } from './lesson/prototype-methods/prototype-methods.component';
import { ClassesComponent } from './lesson/classes/classes.component';
import { ClassInheritanceComponent } from './lesson/class-inheritance/class-inheritance.component';
import { StaticPropertiesComponent } from './lesson/static-properties/static-properties.component';
import { PrivateAndProtectedComponent } from './lesson/private-and-protected/private-and-protected.component';
import { ExtendingBuiltComponent } from './lesson/extending-built/extending-built.component';
import { ClassCheckingComponent } from './lesson/class-checking/class-checking.component';
import { MixinsComponent } from './lesson/mixins/mixins.component';
import { JavascriptErrorHandlingComponent } from './lesson/error-handling/error-handling.component';
import { TryCatchComponent } from './lesson/try-catch/try-catch.component';
import { ExtendingErrorComponent } from './lesson/extending-error/extending-error.component';
import { PromisesComponent } from './lesson/promises/promises.component';
import { PromiseComponent } from './lesson/promise/promise.component';
import { CallbacksComponent } from './lesson/callbacks/callbacks.component';
import { PromisesChainingComponent } from './lesson/promises-chaining/promises-chaining.component';
import { ErrorHandlingWithComponent } from './lesson/error-handling-with/error-handling-with.component';
import { PromiseAPIComponent } from './lesson/promise-api/promise-api.component';
import { PromisificationComponent } from './lesson/promisification/promisification.component';
import { MicrotasksComponent } from './lesson/microtasks/microtasks.component';
import { AsyncAwaitComponent } from './lesson/async-await/async-await.component';
import { AsyncIterationComponent } from './lesson/async-iteration/async-iteration.component';
import { GeneratorsComponent } from './lesson/generators/generators.component';
import { ModulesComponent } from './lesson/modules/modules.component';
import { ModulesDuctionComponent } from './lesson/modules-duction/modules-duction.component';
import { ExportAndImportComponent } from './lesson/export-and-import/export-and-import.component';
import { DynamicImportsComponent } from './lesson/dynamic-imports/dynamic-imports.component';
import { InterviewComponent } from './lesson/interview/interview.component';
import { InterviewOutoutBasedComponent } from './lesson/interview-outout-based/interview-outout-based.component';
import { InterviewPatternBasedComponent } from './lesson/interview-pattern-based/interview-pattern-based.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: JavascriptDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: jsTopics?.intro,
                children: [
                    { path: routeConfig?.empty, component: JavascriptIntroComponent },
                    { path: jsTopics?.manuals, component: ManualsComponent },
                    { path: jsTopics?.code_editors, component: CodeEditorsComponent },
                    { path: jsTopics?.developer_console, component: DeveloperConsoleComponent },
                ]
            },
            {
                path: jsTopics?.fundamentals,
                children: [
                    { path: routeConfig?.empty, component: FundamentalsComponent },
                    { path: jsTopics?.hello_world, component: HelloWorldComponent },
                    { path: jsTopics?.code_structure, component: CodeStructureComponent },
                    { path: jsTopics?.modern_mode, component: ModernModeComponent },
                    { path: jsTopics?.variables, component: VariablesComponent },
                    { path: jsTopics?.data_types, component: DataTypesComponent },
                    { path: jsTopics?.interaction_alert, component: InteractionAlertComponent },
                    { path: jsTopics?.type_conversions, component: TypeConversionsComponent },
                    { path: jsTopics?.basic_operators, component: BasicOperatorsComponent },
                    { path: jsTopics?.comparisons, component: ComparisonsComponent },
                    { path: jsTopics?.conditional_branching, component: ConditionalBranchingComponent },
                    { path: jsTopics?.logical_operators, component: LogicalOperatorsComponent },
                    { path: jsTopics?.nullish, component: NullishComponent },
                    { path: jsTopics?.loops, component: LoopsComponent },
                    { path: jsTopics?.switch, component: SwitchComponent },
                    { path: jsTopics?.functions, component: FunctionsComponent },
                    { path: jsTopics?.expressions, component: ExpressionsComponent },
                    { path: jsTopics?.arrow_functions, component: ArrowFunctionsComponent },
                    { path: jsTopics?.javaScript_specials, component: JavaScriptSpecialsComponent }
                ],
            },
            {
                path: jsTopics?.code_quality,
                children: [
                    { path: routeConfig?.empty, component: CodeQualityComponent },
                    { path: jsTopics?.debugging, component: DebuggingComponent },
                    { path: jsTopics?.comments, component: CommentsComponent },
                    { path: jsTopics?.automated, component: AutomatedComponent },
                    { path: jsTopics?.coding_style, component: CodingStyleComponent },
                    { path: jsTopics?.ninja_code, component: NinjaCodeComponent },
                    { path: jsTopics?.polyfills, component: PolyfillsComponent },
                ],
            },
            {
                path: jsTopics?.objects,
                children: [
                    { path: routeConfig?.empty, component: ObjectsComponent },
                    { path: jsTopics?.basics_objects, component: BasicsObjectsComponent },
                    { path: jsTopics?.object_methods, component: ObjectMethodsComponent },
                    { path: jsTopics?.symbol_type, component: SymbolTypeComponent },
                    { path: jsTopics?.object_references, component: ObjectReferencesComponent },
                    { path: jsTopics?.garbage_collection, component: GarbageCollectionComponent },
                    { path: jsTopics?.constructor, component: ConstructorComponent },
                    { path: jsTopics?.optional_chaining, component: OptionalChainingComponent },
                    { path: jsTopics?.primitive_conversion, component: PrimitiveConversionComponent },
                ],
            },
            {
                path: jsTopics?.primitives_data_types,
                children: [
                    { path: routeConfig?.empty, component: PrimitivesDataTypesComponent },
                    { path: jsTopics?.primitives, component: PrimitivesComponent },
                    { path: jsTopics?.numbers, component: NumbersComponent },
                    { path: jsTopics?.strings, component: StringsComponent },
                    { path: jsTopics?.arrays, component: ArraysComponent },
                    { path: jsTopics?.array_methods, component: ArrayMethodsComponent },
                    { path: jsTopics?.iterables, component: IterablesComponent },
                    { path: jsTopics?.map_and_set, component: MapAndSetComponent },
                    { path: jsTopics?.weakmap, component: WeakmapComponent },
                    { path: jsTopics?.values_entries, component: ValuesEntriesComponent },
                    { path: jsTopics?.destructuring, component: DestructuringComponent },
                    { path: jsTopics?.date_and_time, component: DateAndTimeComponent },
                    { path: jsTopics?.json_methods, component: JsonMethodsComponent },
                ],
            },
            {
                path: jsTopics?.advanced_working,
                children: [
                    { path: routeConfig?.empty, component: AdvancedWorkingComponent },
                    { path: jsTopics?.recursion_and_stack, component: RecursionAndStackComponent },
                    { path: jsTopics?.spread_syntax, component: SpreadSyntaxComponent },
                    { path: jsTopics?.variable_scope, component: VariableScopeComponent },
                    { path: jsTopics?.the_old, component: TheOldComponent },
                    { path: jsTopics?.global_object, component: GlobalObjectComponent },
                    { path: jsTopics?.function_object, component: FunctionObjectComponent },
                    { path: jsTopics?.new_function, component: NewFunctionComponent },
                    { path: jsTopics?.scheduling, component: SchedulingComponent },
                    { path: jsTopics?.decorators, component: DecoratorsComponent },
                    { path: jsTopics?.function_binding, component: FunctionBindingComponent },
                    { path: jsTopics?.arrow_revisited, component: ArrowRevisitedComponent },
                ],
            },
            {
                path: jsTopics?.configuration,
                children: [
                    { path: routeConfig?.empty, component: ConfigurationComponent },
                    { path: jsTopics?.flags_and_descriptors, component: FlagsAndDescriptorsComponent },
                    { path: jsTopics?.getters_and_setters, component: GettersAndSettersComponent },
                ],
            },
            {
                path: jsTopics?.prototypes,
                children: [
                    { path: routeConfig?.empty, component: PrototypeComponent },
                    { path: jsTopics?.prototypal, component: PrototypalComponent },
                    { path: jsTopics?.prototypes, component: PrototypesComponent },
                    { path: jsTopics?.native_prototypes, component: NativePrototypesComponent },
                    { path: jsTopics?.prototype_methods, component: PrototypeMethodsComponent },
                ],
            },
            {
                path: jsTopics?.classes,
                children: [
                    { path: routeConfig?.empty, component: ClassesComponent },
                    { path: jsTopics?.basic_syntax, component: BasicSyntaxComponent },
                    { path: jsTopics?.class_inheritance, component: ClassInheritanceComponent },
                    { path: jsTopics?.static_properties, component: StaticPropertiesComponent },
                    { path: jsTopics?.private_and_protected, component: PrivateAndProtectedComponent },
                    { path: jsTopics?.extending_built, component: ExtendingBuiltComponent },
                    { path: jsTopics?.class_checking, component: ClassCheckingComponent },
                    { path: jsTopics?.mixins, component: MixinsComponent },
                ],
            },
            {
                path: jsTopics?.error_handling,
                children: [
                    { path: routeConfig?.empty, component: JavascriptErrorHandlingComponent },
                    { path: jsTopics?.try_catch, component: TryCatchComponent },
                    { path: jsTopics?.extending_error, component: ExtendingErrorComponent },
                ],
            },
            {
                path: jsTopics?.promises,
                children: [
                    { path: routeConfig?.empty, component: PromisesComponent },
                    { path: jsTopics?.callbacks, component: CallbacksComponent },
                    { path: jsTopics?.promise, component: PromiseComponent },
                    { path: jsTopics?.promises_chaining, component: PromisesChainingComponent },
                    { path: jsTopics?.error_handling_with, component: ErrorHandlingWithComponent },
                    { path: jsTopics?.promise_API, component: PromiseAPIComponent },
                    { path: jsTopics?.promisification, component: PromisificationComponent },
                    { path: jsTopics?.microtasks, component: MicrotasksComponent },
                    { path: jsTopics?.async_await, component: AsyncAwaitComponent },
                ],
            },
            {
                path: jsTopics?.advanced_iteration,
                children: [
                    { path: routeConfig?.empty, component: AdvancedIterationComponent },
                    { path: jsTopics?.generators, component: GeneratorsComponent },
                    { path: jsTopics?.async_iteration, component: AsyncIterationComponent },
                ],
            },
            {
                path: jsTopics?.modules,
                children: [
                    { path: routeConfig?.empty, component: ModulesComponent },
                    { path: jsTopics?.modules_duction, component: ModulesDuctionComponent },
                    { path: jsTopics?.export_and_import, component: ExportAndImportComponent },
                    { path: jsTopics?.dynamic_imports, component: DynamicImportsComponent }
                ],
            },
            {
                path: jsTopics?.inter_views,
                children: [
                    { path: routeConfig?.empty, component: InterviewComponent },
                    { path: jsTopics?.inter_views_concept_based, component: InterviewComponent },
                    { path: jsTopics?.inter_views_output_based, component: InterviewOutoutBasedComponent },
                    { path: jsTopics?.inter_views_pattern_based, component: InterviewPatternBasedComponent }
                ],
            }
        ],
        data: { courceData: courceRoute?.javascript }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class JavascriptRoutingModule { }
