import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TypescriptDashboardComponent } from './dashboard/dashboard.component';
import { TypeScriptLessonComponent } from './lesson/ts-lesson/ts-lesson.component';
import { TypescriptIntroComponent } from './lesson/intro/intro.component';
import { courceRoute, routeConfig, tsTopics } from 'src/app/shared/const/const';
import { LayoutComponent } from 'src/app/shared/components/layout/layout.component';
import { TypescriptVariablesComponent } from './lesson/variables/variables.component';
import { TypescriptDataTypesComponent } from './lesson/data-types/data-types.component';
import { TypescriptFunctionsComponent } from './lesson/functions/functions.component';
import { TypescriptDeclarationsComponent } from './lesson/declarations/declarations.component';
import { TypescriptArrowFunctionsComponent } from './lesson/arrow-functions/arrow-functions.component';
import { ParametersComponent } from './lesson/parameters/parameters.component';
import { RestParametersComponent } from './lesson/rest-parameters/rest-parameters.component';
import { TofixedFunctionComponent } from './lesson/tofixed-function/tofixed-function.component';
import { TolocalestringFunctionComponent } from './lesson/tolocalestring-function/tolocalestring-function.component';
import { ToprecisionFunctionComponent } from './lesson/toprecision-function/toprecision-function.component';
import { InterfacesComponent } from './lesson/interfaces/interfaces.component';
import { ExtendingInterfacesComponent } from './lesson/extending-interfaces/extending-interfaces.component';
import { InterfaceVsTypeAliasComponent } from './lesson/interface-vs-type-alias/interface-vs-type-alias.component';
import { TypescriptClassesComponent } from './lesson/classes/classes.component';
import { ConstructorsComponent } from './lesson/constructors/constructors.component';
import { PropertiesComponent } from './lesson/properties/properties.component';
import { MethodsComponent } from './lesson/methods/methods.component';
import { InheritanceComponent } from './lesson/inheritance/inheritance.component';
import { AccessModifiersComponent } from './lesson/access-modifiers/access-modifiers.component';
import { GenericsComponent } from './lesson/generics/generics.component';
import { GenericFunctionsComponent } from './lesson/generic-functions/generic-functions.component';
import { GenericClassesComponent } from './lesson/generic-classes/generic-classes.component';
import { GenericConstraintsComponent } from './lesson/generic-constraints/generic-constraints.component';
import { TypeInferenceWithGenericsComponent } from './lesson/type-inference-with-generics/type-inference-with-generics.component';
import { GenericUtilitiesComponent } from './lesson/generic-utilities/generic-utilities.component';
import { EnumsComponent } from './lesson/enums/enums.component';
import { NumericEnumsComponent } from './lesson/numeric-enums/numeric-enums.component';
import { StringEnumsComponent } from './lesson/string-enums/string-enums.component';
import { ComputedAndConstantMembersComponent } from './lesson/computed-and-constant-members/computed-and-constant-members.component';
import { ReverseMappingComponent } from './lesson/reverse-mapping/reverse-mapping.component';
import { TypescriptModulesComponent } from './lesson/modules/modules.component';
import { TypescriptExportAndImportComponent } from './lesson/export-and-import/export-and-import.component';
import { DefaultExportsComponent } from './lesson/default-exports/default-exports.component';
import { NamespaceImportsComponent } from './lesson/namespace-imports/namespace-imports.component';
import { ReExportingComponent } from './lesson/re-exporting/re-exporting.component';
import { NamespacesComponent } from './lesson/namespaces/namespaces.component';
import { NestedNamespacesComponent } from './lesson/nested-namespaces/nested-namespaces.component';
import { DeclaringAmbientModulesComponent } from './lesson/declaring-ambient-modules/declaring-ambient-modules.component';
import { MergingNamespacesComponent } from './lesson/merging-namespaces/merging-namespaces.component';
import { TypescriptDecoratorsComponent } from './lesson/decorators/decorators.component';
import { ClassDecoratorsComponent } from './lesson/class-decorators/class-decorators.component';
import { MethodDecoratorsComponent } from './lesson/method-decorators/method-decorators.component';
import { PropertyDecoratorsComponent } from './lesson/property-decorators/property-decorators.component';
import { ParameterDecoratorsComponent } from './lesson/parameter-decorators/parameter-decorators.component';
import { DecoratorFactoriesComponent } from './lesson/decorator-factories/decorator-factories.component';
import { TypescriptMixinsComponent } from './lesson/mixins/mixins.component';
import { CompositionOverInheritanceComponent } from './lesson/composition-over-inheritance/composition-over-inheritance.component';
import { ContextualTypingComponent } from './lesson/contextual-typing/contextual-typing.component';
import { BestCommonTypeComponent } from './lesson/best-common-type/best-common-type.component';
import { TypeWideningAndNarrowingComponent } from './lesson/type-widening-and-narrowing/type-widening-and-narrowing.component';
import { DefiniteAssignmentAssertionsComponent } from './lesson/definite-assignment-assertions/definite-assignment-assertions.component';
import { TypeGuardsComponent } from './lesson/type-guards/type-guards.component';
import { TypeofTypeGuardsComponent } from './lesson/typeof-type-guards/typeof-type-guards.component';
import { UserDefinedTypeGuardsComponent } from './lesson/user-defined-type-guards/user-defined-type-guards.component';
import { InstanceofTypeGuardsComponent } from './lesson/instanceof-type-guards/instanceof-type-guards.component';
import { UnionAndIntersectionTypesComponent } from './lesson/union-and-intersection-types/union-and-intersection-types.component';
import { UnionTypesComponent } from './lesson/union-types/union-types.component';
import { IntersectionTypesComponent } from './lesson/intersection-types/intersection-types.component';
import { DiscriminatedUnionsComponent } from './lesson/discriminated-unions/discriminated-unions.component';
import { AdvancedTypesComponent } from './lesson/advanced-types/advanced-types.component';
import { ConditionalTypesComponent } from './lesson/conditional-types/conditional-types.component';
import { MappedTypesComponent } from './lesson/mapped-types/mapped-types.component';
import { IndexTypesComponent } from './lesson/index-types/index-types.component';
import { TupleTypesComponent } from './lesson/tuple-types/tuple-types.component';
import { KeyofComponent } from './lesson/keyof/keyof.component';
import { TypeofComponent } from './lesson/typeof/typeof.component';
import { InferTypeComponent } from './lesson/infer-type/infer-type.component';
import { UtilityTypeComponent } from './lesson/utility-type/utility-type.component';
import { UtPartialTypeComponent } from './lesson/ut-partial-type/ut-partial-type.component';
import { RecordTypeComponent } from './lesson/record-type/record-type.component';
import { AwaitedTypeComponent } from './lesson/awaited-type/awaited-type.component';
import { UtRequiredTypeComponent } from './lesson/ut-required-type/ut-required-type.component';
import { OmitTypeComponent } from './lesson/omit-type/omit-type.component';
import { PickTypeComponent } from './lesson/pick-type/pick-type.component';
import { UtExtractTypeComponent } from './lesson/ut-extract-type/ut-extract-type.component';
import { CapitalizeTypeComponent } from './lesson/capitalize-type/capitalize-type.component';
import { LowercaseTypeComponent } from './lesson/lowercase-type/lowercase-type.component';
import { ConstructorParametersTypeComponent } from './lesson/constructor-parameters-type/constructor-parameters-type.component';
import { ReturntypeComponent } from './lesson/returntype/returntype.component';
import { CreatingTypesComponent } from './lesson/creating-types/creating-types.component';
import { UtExcludeTypeComponent } from './lesson/ut-exclude-type/ut-exclude-type.component';
import { UncapitalizeTypeComponent } from './lesson/uncapitalize-type/uncapitalize-type.component';
import { OoProgrammingComponent } from './lesson/oo-programming/oo-programming.component';
import { StandaloneObjectsComponent } from './lesson/standalone-objects/standalone-objects.component';
import { PropertyModifiersComponent } from './lesson/property-modifiers/property-modifiers.component';
import { ParameterPropertiesComponent } from './lesson/parameter-properties/parameter-properties.component';
import { GettersSettersComponent } from './lesson/getters-setters/getters-setters.component';
import { StaticMethodsComponent } from './lesson/static-methods/static-methods.component';
import { IndexSignaturesComponent } from './lesson/index-signatures/index-signatures.component';
import { CompositionComponent } from './lesson/composition/composition.component';
import { MethodsMComponent } from './lesson/methods-m/methods-m.component';
import { ValueOfMethodComponent } from './lesson/value-of-method/value-of-method.component';
import { TostringMethodComponent } from './lesson/tostring-method/tostring-method.component';
import { ToexponentialMethodComponent } from './lesson/toexponential-method/toexponential-method.component';
import { MethodOverridingComponent } from './lesson/method-overriding/method-overriding.component';
import { TypescriptArrayMethodsComponent } from './lesson/array-methods/array-methods.component';
import { StringMethodsComponent } from './lesson/string-methods/string-methods.component';
import { TypescriptObjectMethodsComponent } from './lesson/object-methods/object-methods.component';
import { AdvanceComponent } from './lesson/advance/advance.component';
import { GenericObjectTypesComponent } from './lesson/generic-object-types/generic-object-types.component';
import { CallSignaturesComponent } from './lesson/call-signatures/call-signatures.component';
import { DeclaringThisInFunctionComponent } from './lesson/declaring-this-in-function/declaring-this-in-function.component';
import { ConstructSignaturesComponent } from './lesson/construct-signatures/construct-signatures.component';
import { UnknownFunctionComponent } from './lesson/unknown-function/unknown-function.component';
import { GenericParameterDefaultsComponent } from './lesson/generic-parameter-defaults/generic-parameter-defaults.component';
import { StrictnullchecksOnTypeComponent } from './lesson/strictnullchecks-on-type/strictnullchecks-on-type.component';
import { NonNullAssertionComponent } from './lesson/non-null-assertion/non-null-assertion.component';
import { StrictnullchecksOffTypeComponent } from './lesson/strictnullchecks-off-type/strictnullchecks-off-type.component';
import { AmbientsDeclarationComponent } from './lesson/ambients-declaration/ambients-declaration.component';
import { ExhaustivenessCheckingComponent } from './lesson/exhaustiveness-checking/exhaustiveness-checking.component';
import { WritingGoodOverloadsComponent } from './lesson/writing-good-overloads/writing-good-overloads.component';
import { AliasesTypeComponent } from './lesson/aliases-type/aliases-type.component';
import { SpecifyingTypeArgumentsComponent } from './lesson/specifying-type-arguments/specifying-type-arguments.component';
import { LiteralInferenceTypeComponent } from './lesson/literal-inference-type/literal-inference-type.component';
import { ReturnTypeVoidComponent } from './lesson/return-type-void/return-type-void.component';
import { TsTemplateLiteralTypesComponent } from './lesson/template-literal-types/template-literal-types.component';
import { TsParametersNonnullableInstancetypeComponent } from './lesson/parameters-nonnullable-instancetype/parameters-nonnullable-instancetype.component';
import { TsAsyncTypingComponent } from './lesson/async-typing/async-typing.component';
import { TsIteratorsAndGeneratorsComponent } from './lesson/iterators-and-generators/iterators-and-generators.component';
import { TsErrorHandlingPatternsComponent } from './lesson/error-handling-patterns/error-handling-patterns.component';
import { TsTsconfigInDepthComponent } from './lesson/tsconfig-in-depth/tsconfig-in-depth.component';
import { TsDeclarationFilesComponent } from './lesson/declaration-files/declaration-files.component';
import { TsTestingAndLintingComponent } from './lesson/testing-and-linting/testing-and-linting.component';
import { TsMigratingToTypescriptComponent } from './lesson/migrating-to-typescript/migrating-to-typescript.component';
import { TsDomAndEventTypingComponent } from './lesson/dom-and-event-typing/dom-and-event-typing.component';
import { TsTypescriptWithNodeComponent } from './lesson/typescript-with-node/typescript-with-node.component';
import { TsTypescriptWithAngularComponent } from './lesson/typescript-with-angular/typescript-with-angular.component';
import { TsProjectRestClientComponent } from './lesson/project-rest-client/project-rest-client.component';
import { TsProjectSchemaValidatorComponent } from './lesson/project-schema-validator/project-schema-validator.component';
import { TsProjectInventoryCliComponent } from './lesson/project-inventory-cli/project-inventory-cli.component';
import { TsInterviewComponent } from './lesson/interview/interview.component';
import { TsInterviewOutoutBasedComponent } from './lesson/interview-outout-based/interview-outout-based.component';

const routes: Routes = [
    { path: routeConfig?.empty, component: TypescriptDashboardComponent },
    {
        path: routeConfig?.version, component: LayoutComponent,
        children: [
            {
                path: tsTopics?.fundamentals,
                children: [
                    { path: routeConfig?.empty, redirectTo: tsTopics?.setup_and_tsc, pathMatch: 'full' },
                    { path: tsTopics?.setup_and_tsc, component: TypeScriptLessonComponent, data: { lessonId: 'setup-and-tsc' } },
                    { path: tsTopics?.annotations_and_inference, component: TypeScriptLessonComponent, data: { lessonId: 'annotations-and-inference' } },
                    { path: tsTopics?.primitive_types, component: TypeScriptLessonComponent, data: { lessonId: 'primitive-types' } },
                    { path: tsTopics?.arrays_and_tuples, component: TypeScriptLessonComponent, data: { lessonId: 'arrays-and-tuples' } },
                    { path: tsTopics?.any_unknown_never_void, component: TypeScriptLessonComponent, data: { lessonId: 'any-unknown-never-void' } },
                    { path: tsTopics?.function_types, component: TypeScriptLessonComponent, data: { lessonId: 'function-types' } },
                    { path: tsTopics?.object_types, component: TypeScriptLessonComponent, data: { lessonId: 'object-types' } },
                    { path: tsTopics?.optional_and_readonly, component: TypeScriptLessonComponent, data: { lessonId: 'optional-and-readonly' } },
                ],
            },
            {
                path: tsTopics?.tsintro,
                children: [
                    { path: routeConfig?.empty, component: TypescriptIntroComponent },
                    { path: tsTopics?.installing_typeScript, redirectTo: '/typescript/v1/fundamentals/setup-and-tsc', pathMatch: 'full' },
                    { path: tsTopics?.variables, component: TypescriptVariablesComponent },
                ],
            },
            {
                path: tsTopics?.data_types,
                children: [
                    { path: routeConfig?.empty, component: TypescriptDataTypesComponent },
                ],
            },
            {
                path: tsTopics?.functions,
                children: [
                    { path: routeConfig?.empty, component: TypescriptFunctionsComponent },
                    { path: tsTopics?.declarations, component: TypescriptDeclarationsComponent },
                    { path: tsTopics?.arrow_functions, component: TypescriptArrowFunctionsComponent },
                    { path: tsTopics?.parameters, component: ParametersComponent },
                    { path: tsTopics?.rest_parameters, component: RestParametersComponent },
                    { path: tsTopics?.tofixed_function, component: TofixedFunctionComponent },
                    { path: tsTopics?.tolocalestring_function, component: TolocalestringFunctionComponent },
                    { path: tsTopics?.toprecision_function, component: ToprecisionFunctionComponent },
                ],
            },
            {
                path: tsTopics?.interfaces,
                children: [
                    { path: routeConfig?.empty, component: InterfacesComponent },
                    { path: tsTopics?.object_shape, redirectTo: '/typescript/v1/fundamentals/object-types', pathMatch: 'full' },
                    { path: tsTopics?.optional_properties, redirectTo: '/typescript/v1/fundamentals/optional-and-readonly', pathMatch: 'full' },
                    { path: tsTopics?.readonly_properties, redirectTo: '/typescript/v1/fundamentals/optional-and-readonly', pathMatch: 'full' },
                    { path: tsTopics?.extending_interfaces, component: ExtendingInterfacesComponent },
                    { path: tsTopics?.interface_vs_type_alias, component: InterfaceVsTypeAliasComponent },
                ],
            },
            {
                path: tsTopics?.classes,
                children: [
                    { path: routeConfig?.empty, component: TypescriptClassesComponent },
                    { path: tsTopics?.constructors, component: ConstructorsComponent },
                    { path: tsTopics?.properties, component: PropertiesComponent },
                    { path: tsTopics?.methods, component: MethodsComponent },
                    { path: tsTopics?.inheritance, component: InheritanceComponent },
                    { path: tsTopics?.access_modifiers, component: AccessModifiersComponent },
                ],
            },
            {
                path: tsTopics?.generics,
                children: [
                    { path: routeConfig?.empty, component: GenericsComponent },
                    { path: tsTopics?.generic_functions, component: GenericFunctionsComponent },
                    { path: tsTopics?.generic_classes, component: GenericClassesComponent },
                    { path: tsTopics?.generic_constraints, component: GenericConstraintsComponent },
                    { path: tsTopics?.type_inference_with_generics, component: TypeInferenceWithGenericsComponent },
                    { path: tsTopics?.generic_utilities, component: GenericUtilitiesComponent },
                ],
            }, {
                path: tsTopics?.enums,
                children: [
                    { path: routeConfig?.empty, component: EnumsComponent },
                    { path: tsTopics?.numeric_enums, component: NumericEnumsComponent },
                    { path: tsTopics?.string_enums, component: StringEnumsComponent },
                    { path: tsTopics?.computed_and_constant_members, component: ComputedAndConstantMembersComponent },
                    { path: tsTopics?.reverse_mapping, component: ReverseMappingComponent },
                ],
            },
            {
                path: tsTopics?.modules,
                children: [
                    { path: routeConfig?.empty, component: TypescriptModulesComponent },
                    { path: tsTopics?.module_basics, redirectTo: '/typescript/v1/modules', pathMatch: 'full' },
                    { path: tsTopics?.export_and_import, component: TypescriptExportAndImportComponent },
                    { path: tsTopics?.default_exports, component: DefaultExportsComponent },
                    { path: tsTopics?.namespace_imports, component: NamespaceImportsComponent },
                    { path: tsTopics?.re_exporting, component: ReExportingComponent },
                ],
            },
            {
                path: tsTopics?.namespaces,
                children: [
                    { path: routeConfig?.empty, component: NamespacesComponent },
                    { path: tsTopics?.namespaces_in_typeScript, redirectTo: '/typescript/v1/namespaces', pathMatch: 'full' },
                    { path: tsTopics?.nested_namespaces, component: NestedNamespacesComponent },
                    { path: tsTopics?.declaring_ambient_modules, component: DeclaringAmbientModulesComponent },
                    { path: tsTopics?.merging_namespaces, component: MergingNamespacesComponent },
                ],
            },
            {
                path: tsTopics?.decorators,
                children: [
                    { path: routeConfig?.empty, component: TypescriptDecoratorsComponent },
                    { path: tsTopics?.introduction_to_decorators, redirectTo: '/typescript/v1/decorators', pathMatch: 'full' },
                    { path: tsTopics?.class_decorators, component: ClassDecoratorsComponent },
                    { path: tsTopics?.method_decorators, component: MethodDecoratorsComponent },
                    { path: tsTopics?.property_decorators, component: PropertyDecoratorsComponent },
                    { path: tsTopics?.parameter_decorators, component: ParameterDecoratorsComponent },
                    { path: tsTopics?.decorator_factories, component: DecoratorFactoriesComponent },
                ],
            },
            {
                path: tsTopics?.mixins,
                children: [
                    { path: routeConfig?.empty, component: TypescriptMixinsComponent },
                    { path: tsTopics?.mixins_in_typeScript, redirectTo: '/typescript/v1/mixins', pathMatch: 'full' },
                    { path: tsTopics?.composition_over_inheritance, component: CompositionOverInheritanceComponent },
                ],
            },
            {
                path: tsTopics?.type_inference,
                children: [
                    { path: routeConfig?.empty, redirectTo: '/typescript/v1/typeInference/contextualTyping', pathMatch: 'full' },
                    { path: tsTopics?.contextual_typing, component: ContextualTypingComponent },
                    { path: tsTopics?.best_common_type, component: BestCommonTypeComponent },
                    { path: tsTopics?.type_widening_and_narrowing, component: TypeWideningAndNarrowingComponent },
                    { path: tsTopics?.definite_assignment_assertions, component: DefiniteAssignmentAssertionsComponent },
                ],
            },
            {
                path: tsTopics?.type_guards,
                children: [
                    { path: routeConfig?.empty, component: TypeGuardsComponent },
                    { path: tsTopics?.typeof_type_guards, component: TypeofTypeGuardsComponent },
                    { path: tsTopics?.instanceof_type_guards, component: InstanceofTypeGuardsComponent },
                    { path: tsTopics?.user_defined_type_guards, component: UserDefinedTypeGuardsComponent },
                ],
            },
            {
                path: tsTopics?.union_and_intersection_types,
                children: [
                    { path: routeConfig?.empty, component: UnionAndIntersectionTypesComponent },
                    { path: tsTopics?.union_types, component: UnionTypesComponent },
                    { path: tsTopics?.intersection_types, component: IntersectionTypesComponent },
                    { path: tsTopics?.discriminated_unions, component: DiscriminatedUnionsComponent },
                ],
            },
            {
                path: tsTopics?.advanced_types,
                children: [
                    { path: routeConfig?.empty, component: AdvancedTypesComponent },
                    { path: tsTopics?.conditional_types, component: ConditionalTypesComponent },
                    { path: tsTopics?.mapped_types, component: MappedTypesComponent },
                    { path: tsTopics?.index_types, component: IndexTypesComponent },
                    { path: tsTopics?.tuple_types, component: TupleTypesComponent },
                    { path: tsTopics?.keyof, component: KeyofComponent },
                    { path: tsTopics?.typeof, component: TypeofComponent },
                    { path: tsTopics?.infer_type, component: InferTypeComponent },
                    { path: tsTopics?.template_literal_types, component: TsTemplateLiteralTypesComponent },
                    { path: tsTopics?.partial_type, redirectTo: '/typescript/v1/utilityType/utPartialType', pathMatch: 'full' },
                    { path: tsTopics?.required_type, redirectTo: '/typescript/v1/utilityType/utRequiredType', pathMatch: 'full' },
                    { path: tsTopics?.extract_type, redirectTo: '/typescript/v1/utilityType/utExtractType', pathMatch: 'full' },
                    { path: tsTopics?.exclude_type, redirectTo: '/typescript/v1/utilityType/utExcludeType', pathMatch: 'full' },
                    { path: tsTopics?.duck_typing, redirectTo: '/typescript/v1/fundamentals/object-types', pathMatch: 'full' },
                ],
            },
            {
                path: tsTopics?.utility_type,
                children: [
                    { path: routeConfig?.empty, component: UtilityTypeComponent },
                    { path: tsTopics?.ut_partial_type, component: UtPartialTypeComponent },
                    { path: tsTopics?.record_type, component: RecordTypeComponent },
                    { path: tsTopics?.awaited_type, component: AwaitedTypeComponent },
                    { path: tsTopics?.ut_required_type, component: UtRequiredTypeComponent },
                    { path: tsTopics?.omit_type, component: OmitTypeComponent },
                    { path: tsTopics?.pick_type, component: PickTypeComponent },
                    { path: tsTopics?.ut_extract_type, component: UtExtractTypeComponent },
                    { path: tsTopics?.capitalize_type, component: CapitalizeTypeComponent },
                    { path: tsTopics?.lowercase_type, component: LowercaseTypeComponent },
                    { path: tsTopics?.constructorParameters_type, component: ConstructorParametersTypeComponent },
                    { path: tsTopics?.returntype, component: ReturntypeComponent },
                    { path: tsTopics?.creating_types, component: CreatingTypesComponent },
                    { path: tsTopics?.ut_exclude_type, component: UtExcludeTypeComponent },
                    { path: tsTopics?.uncapitalize_type, component: UncapitalizeTypeComponent },
                    { path: tsTopics?.parameters_nonnullable_instancetype, component: TsParametersNonnullableInstancetypeComponent },
                ],
            },
            {
                path: tsTopics?.oo_programming,
                children: [
                    { path: routeConfig?.empty, component: OoProgrammingComponent },
                    { path: tsTopics?.classes_objects, redirectTo: '/typescript/v1/classes', pathMatch: 'full' },
                    { path: tsTopics?.standalone_objects, component: StandaloneObjectsComponent },
                    { path: tsTopics?.oo_constructors, redirectTo: '/typescript/v1/classes/constructors', pathMatch: 'full' },
                    { path: tsTopics?.property_modifiers, component: PropertyModifiersComponent },
                    { path: tsTopics?.oo_access_modifiers, redirectTo: '/typescript/v1/classes/accessModifiers', pathMatch: 'full' },
                    { path: tsTopics?.parameter_properties, component: ParameterPropertiesComponent },
                    { path: tsTopics?.getters_setters, component: GettersSettersComponent },
                    { path: tsTopics?.static_methods, component: StaticMethodsComponent },
                    { path: tsTopics?.index_signatures, component: IndexSignaturesComponent },
                    { path: tsTopics?.oo_inheritance, redirectTo: '/typescript/v1/classes/inheritance', pathMatch: 'full' },
                    { path: tsTopics?.composition, component: CompositionComponent },
                    { path: tsTopics?.oo_interfaces, redirectTo: '/typescript/v1/interfaces', pathMatch: 'full' },
                ],
            },
            {
                path: tsTopics?.methods_m,
                children: [
                    { path: routeConfig?.empty, component: MethodsMComponent },
                    { path: tsTopics?.valueOf_method, component: ValueOfMethodComponent },
                    { path: tsTopics?.tostring_method, component: TostringMethodComponent },
                    { path: tsTopics?.toexponential_method, component: ToexponentialMethodComponent },
                    { path: tsTopics?.method_overriding, component: MethodOverridingComponent },
                    { path: tsTopics?.array_methods, component: TypescriptArrayMethodsComponent },
                    { path: tsTopics?.string_methods, component: StringMethodsComponent },
                    { path: tsTopics?.object_methods, component: TypescriptObjectMethodsComponent },
                ],
            },
            {
                path: tsTopics?.advance,
                children: [
                    { path: routeConfig?.empty, component: AdvanceComponent },
                    { path: tsTopics?.generic_object_types, component: GenericObjectTypesComponent },
                    { path: tsTopics?.call_signatures, component: CallSignaturesComponent },
                    { path: tsTopics?.declaring_this_in_function, component: DeclaringThisInFunctionComponent },
                    { path: tsTopics?.constraints, redirectTo: '/typescript/v1/generics/genericConstraints', pathMatch: 'full' },
                    { path: tsTopics?.construct_signatures, component: ConstructSignaturesComponent },
                    { path: tsTopics?.generic_parameter_defaults, component: GenericParameterDefaultsComponent },
                    { path: tsTopics?.unknown_function, component: UnknownFunctionComponent },
                    { path: tsTopics?.non_null_assertion, component: NonNullAssertionComponent },
                    { path: tsTopics?.object_type_optional, redirectTo: '/typescript/v1/fundamentals/optional-and-readonly', pathMatch: 'full' },
                    { path: tsTopics?.strictnullchecks_on_type, component: StrictnullchecksOnTypeComponent },
                    { path: tsTopics?.strictnullchecks_off_type, component: StrictnullchecksOffTypeComponent },
                    { path: tsTopics?.accessor, redirectTo: '/typescript/v1/ooProgramming/gettersSetters', pathMatch: 'full' },
                    { path: tsTopics?.ambients_declaration, component: AmbientsDeclarationComponent },
                    { path: tsTopics?.exhaustiveness_checking, component: ExhaustivenessCheckingComponent },
                    { path: tsTopics?.writing_good_overloads, component: WritingGoodOverloadsComponent },
                    { path: tsTopics?.aliases_type, component: AliasesTypeComponent },
                    { path: tsTopics?.specifying_type_arguments, component: SpecifyingTypeArgumentsComponent },
                    { path: tsTopics?.literal_inference_type, component: LiteralInferenceTypeComponent },
                    { path: tsTopics?.interfaces_type, redirectTo: '/typescript/v1/interfaces', pathMatch: 'full' },
                    { path: tsTopics?.return_type_void, component: ReturnTypeVoidComponent },
                ],
            },
            {
                path: tsTopics?.async_and_errors,
                children: [
                    { path: routeConfig?.empty, redirectTo: '/typescript/v1/asyncAndErrors/asyncTyping', pathMatch: 'full' },
                    { path: tsTopics?.async_typing, component: TsAsyncTypingComponent },
                    { path: tsTopics?.iterators_and_generators, component: TsIteratorsAndGeneratorsComponent },
                    { path: tsTopics?.error_handling_patterns, component: TsErrorHandlingPatternsComponent },
                ],
            },
            {
                path: tsTopics?.tooling,
                children: [
                    { path: routeConfig?.empty, redirectTo: '/typescript/v1/tooling/tsconfigInDepth', pathMatch: 'full' },
                    { path: tsTopics?.tsconfig_in_depth, component: TsTsconfigInDepthComponent },
                    { path: tsTopics?.declaration_files, component: TsDeclarationFilesComponent },
                    { path: tsTopics?.testing_and_linting, component: TsTestingAndLintingComponent },
                    { path: tsTopics?.migrating_to_typescript, component: TsMigratingToTypescriptComponent },
                ],
            },
            {
                path: tsTopics?.ts_in_practice,
                children: [
                    { path: routeConfig?.empty, redirectTo: '/typescript/v1/typescriptInPractice/domAndEventTyping', pathMatch: 'full' },
                    { path: tsTopics?.dom_and_event_typing, component: TsDomAndEventTypingComponent },
                    { path: tsTopics?.typescript_with_node, component: TsTypescriptWithNodeComponent },
                    { path: tsTopics?.typescript_with_angular, component: TsTypescriptWithAngularComponent },
                ],
            },
            {
                path: tsTopics?.ts_projects,
                children: [
                    { path: routeConfig?.empty, redirectTo: '/typescript/v1/projects/projectRestClient', pathMatch: 'full' },
                    { path: tsTopics?.project_rest_client, component: TsProjectRestClientComponent },
                    { path: tsTopics?.project_schema_validator, component: TsProjectSchemaValidatorComponent },
                    { path: tsTopics?.project_inventory_cli, component: TsProjectInventoryCliComponent },
                ],
            },
            {
                path: tsTopics?.inter_views,
                children: [
                    { path: routeConfig?.empty, component: TsInterviewComponent },
                    { path: tsTopics?.inter_views_concept_based, component: TsInterviewComponent },
                    { path: tsTopics?.inter_views_output_based, component: TsInterviewOutoutBasedComponent },
                ],
            }
        ],
        data: { courceData: courceRoute?.typescript }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class TypescriptRoutingModule { }
