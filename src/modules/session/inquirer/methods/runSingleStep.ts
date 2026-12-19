import { checkbox, editor, input, select } from "@inquirer/prompts";
import { ok } from "neverthrow";
import { match } from "ts-pattern";
import z from "zod";

import { createError } from "../../../../utils/deps/neverthrow/errorFactory.js";
import { appErrAsyncFromThrowable } from "../../../../utils/deps/neverthrow/errorFromThrowable.js";
import {
  createAbsolutePathWithExtensionSchema,
  createRelativePathWithExtensionSchema,
} from "../../../../validation/path/factories/pathWithExtension.js";
import type { InputPromptValidationSchema } from "../../../../validation/resourceFragments/validation/codec/shorthands/inputPrompt.js";
import type { Workflow } from "../../../../validation/resources/config/workflow/schemas/workflow.js";
import {
  GitCommitHashSchema,
  NonEmptyStringSchema,
  UrlSchema,
  type NonEmptyString,
} from "../../../../validation/string/customTypes/string.js";
import type { ResourceContext } from "../../../resourceContext/factory/resourceContext.js";
import type { TemplateVariableContext } from "../../../templateVariableContext/factories/factory.js";
import type { TemplateVariableSpecs } from "../../../templateVariableSpecs/factories/factory.js";
import type { TemplateVariableSpecToZodSchema } from "../../../templateVariableSpecs/methods/buildZodSchema.js";

const createInputStepValidatorFn = (
  inputPromptValidation: z.output<typeof InputPromptValidationSchema>,
  opts: { fieldName: NonEmptyString },
) => {
  const result: (sessionInput: string | undefined) => string | boolean = match(
    inputPromptValidation,
  )
    .returnType<(sessionInput: string | undefined) => string | boolean>()
    .with({ type: "required", validator: { type: "boolean" } }, (requiredBooleanValidation) => {
      return (sessionInput: string | undefined) => {
        if (sessionInput === undefined) {
          return (
            requiredBooleanValidation.error?.requiredErrorMessage ??
            `Field "${opts.fieldName}" is required`
          );
        }
        const parseResult = z.boolean().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            requiredBooleanValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with(
      { type: "required", validator: { type: "gitCommitHash" } },
      (requiredBooleanValidation) => {
        return (sessionInput: string | undefined) => {
          if (sessionInput === undefined) {
            return (
              requiredBooleanValidation.error?.requiredErrorMessage ??
              `Field "${opts.fieldName}" is required`
            );
          }
          const parseResult = GitCommitHashSchema.safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              requiredBooleanValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with({ type: "required", validator: { type: "number" } }, (requiredNumericValidation) => {
      return (sessionInput: string | undefined) => {
        if (sessionInput === undefined) {
          return (
            requiredNumericValidation.error?.requiredErrorMessage ??
            `Field "${opts.fieldName}" is required`
          );
        }
        const parseResult = z.number().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            requiredNumericValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with(
      { type: "required", validator: { type: "pathWithExtension" } },
      (requiredPathWithExtensionValidation) => {
        return (sessionInput: string | undefined) => {
          if (sessionInput === undefined) {
            return (
              requiredPathWithExtensionValidation.error?.requiredErrorMessage ??
              `Field "${opts.fieldName}" is required`
            );
          }
          const ResolvedPathWithExtensionSchema = z.union([
            createAbsolutePathWithExtensionSchema(
              (
                requiredPathWithExtensionValidation.validator as Extract<
                  z.output<typeof InputPromptValidationSchema>["validator"],
                  { type: "pathWithExtension" }
                >
              ).extension,
            ),
            createRelativePathWithExtensionSchema(
              (
                requiredPathWithExtensionValidation.validator as Extract<
                  z.output<typeof InputPromptValidationSchema>["validator"],
                  { type: "pathWithExtension" }
                >
              ).extension,
            ),
          ]);
          const parseResult = ResolvedPathWithExtensionSchema.safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              requiredPathWithExtensionValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with({ type: "required", validator: { type: "string" } }, (requiredStringValidation) => {
      return (sessionInput: string | undefined) => {
        if (sessionInput === undefined) {
          return (
            requiredStringValidation.error?.requiredErrorMessage ??
            `Field "${opts.fieldName}" is required`
          );
        }
        const parseResult = NonEmptyStringSchema.safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            requiredStringValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with({ type: "required", validator: { type: "url" } }, (requiredStringValidation) => {
      return (sessionInput: string | undefined) => {
        if (sessionInput === undefined) {
          return (
            requiredStringValidation.error?.requiredErrorMessage ??
            `Field "${opts.fieldName}" is required`
          );
        }
        const parseResult = UrlSchema.safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            requiredStringValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with({ type: "optional", validator: { type: "boolean" } }, (optionalBooleanValidation) => {
      return (sessionInput: string | undefined) => {
        const parseResult = z.boolean().optional().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            optionalBooleanValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with(
      { type: "optional", validator: { type: "gitCommitHash" } },
      (optionalBooleanValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = GitCommitHashSchema.optional().safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalBooleanValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with({ type: "optional", validator: { type: "number" } }, (optionalNumericValidation) => {
      return (sessionInput: string | undefined) => {
        const parseResult = z.number().optional().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            optionalNumericValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with(
      { type: "optional", validator: { type: "pathWithExtension" } },
      (optionalPathWithExtensionValidation) => {
        return (sessionInput: string | undefined) => {
          const ResolvedPathWithExtensionSchema = z
            .union([
              createAbsolutePathWithExtensionSchema(
                (
                  optionalPathWithExtensionValidation.validator as Extract<
                    z.output<typeof InputPromptValidationSchema>["validator"],
                    { type: "pathWithExtension" }
                  >
                ).extension,
              ),
              createRelativePathWithExtensionSchema(
                (
                  optionalPathWithExtensionValidation.validator as Extract<
                    z.output<typeof InputPromptValidationSchema>["validator"],
                    { type: "pathWithExtension" }
                  >
                ).extension,
              ),
            ])
            .optional();
          const parseResult = ResolvedPathWithExtensionSchema.safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalPathWithExtensionValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with({ type: "optional", validator: { type: "string" } }, (optionalStringValidation) => {
      return (sessionInput: string | undefined) => {
        const parseResult = NonEmptyStringSchema.optional().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            optionalStringValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with({ type: "optional", validator: { type: "url" } }, (optionalStringValidation) => {
      return (sessionInput: string | undefined) => {
        const parseResult = UrlSchema.optional().safeParse(sessionInput);
        if (!parseResult.success) {
          return (
            optionalStringValidation.error?.typeErrorMessage ?? z.prettifyError(parseResult.error)
          );
        }
        return true;
      };
    })
    .with(
      { type: "optionalWithDefault", validator: { type: "boolean" } },
      (optionalWithDefaultBooleanValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = z
            .boolean()
            .prefault(optionalWithDefaultBooleanValidation.value as any)
            .safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultBooleanValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with(
      { type: "optionalWithDefault", validator: { type: "gitCommitHash" } },
      (optionalWithDefaultBooleanValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = GitCommitHashSchema.prefault(
            optionalWithDefaultBooleanValidation.value as any,
          ).safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultBooleanValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with(
      { type: "optionalWithDefault", validator: { type: "number" } },
      (optionalWithDefaultNumericValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = z
            .number()
            .prefault(optionalWithDefaultNumericValidation.value as any)
            .safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultNumericValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with(
      { type: "optionalWithDefault", validator: { type: "pathWithExtension" } },
      (optionalWithDefaultPathWithExtensionValidation) => {
        return (sessionInput: string | undefined) => {
          const ResolvedPathWithExtensionSchema = z
            .union([
              createAbsolutePathWithExtensionSchema(
                (
                  optionalWithDefaultPathWithExtensionValidation.validator as Extract<
                    z.output<typeof InputPromptValidationSchema>["validator"],
                    { type: "pathWithExtension" }
                  >
                ).extension,
              ),
              createRelativePathWithExtensionSchema(
                (
                  optionalWithDefaultPathWithExtensionValidation.validator as Extract<
                    z.output<typeof InputPromptValidationSchema>["validator"],
                    { type: "pathWithExtension" }
                  >
                ).extension,
              ),
            ])
            .prefault(optionalWithDefaultPathWithExtensionValidation.value as any);
          const parseResult = ResolvedPathWithExtensionSchema.safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultPathWithExtensionValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with(
      { type: "optionalWithDefault", validator: { type: "string" } },
      (optionalWithDefaultStringValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = NonEmptyStringSchema.prefault(
            optionalWithDefaultStringValidation.value as any,
          ).safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultStringValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .with(
      { type: "optionalWithDefault", validator: { type: "url" } },
      (optionalWithDefaultStringValidation) => {
        return (sessionInput: string | undefined) => {
          const parseResult = UrlSchema.prefault(
            optionalWithDefaultStringValidation.value as any,
          ).safeParse(sessionInput);
          if (!parseResult.success) {
            return (
              optionalWithDefaultStringValidation.error?.typeErrorMessage ??
              z.prettifyError(parseResult.error)
            );
          }
          return true;
        };
      },
    )
    .exhaustive();
  return result;
};

export const createInquirerSessionRunStep =
  <
    VariableSpecs extends Record<string, TemplateVariableSpecs>,
    ZodSchemas extends {
      [key in keyof VariableSpecs]: TemplateVariableSpecToZodSchema<VariableSpecs[key]>;
    },
  >(
    resourceContext: ResourceContext,
    templateVariableContext: TemplateVariableContext<VariableSpecs, ZodSchemas>,
  ) =>
  (workflowStep: Workflow["steps"][number]) => {
    return match(workflowStep)
      .with({ type: "input" }, async (inputWorkflowStep) => {
        const validateFn = createInputStepValidatorFn(inputWorkflowStep.validation, {
          fieldName: inputWorkflowStep.targetVariable ?? inputWorkflowStep.id,
        });
        const templateVariableContextKey = inputWorkflowStep.targetVariable ?? inputWorkflowStep.id;
        const inputPromptResult = await appErrAsyncFromThrowable(
          () => {
            return input({
              message: inputWorkflowStep.message,
              validate: validateFn,
            });
          },
          (err: unknown) =>
            createError("dependency_inquirer_input_inputPromptError", {
              error: err instanceof Error ? err : null,
            }),
        )();
        if (!inputPromptResult.isOk()) {
          return inputPromptResult;
        }
        const setValueResult = templateVariableContext.setValue(
          templateVariableContextKey,
          // @ts-expect-error
          inputPromptResult.value,
        );
        if (!setValueResult.isOk()) {
          return setValueResult;
        }
        return ok(undefined);
      })
      .with({ type: "editor" }, async (editorWorkflowStep) => {
        const templateVariableContextKey =
          editorWorkflowStep.targetVariable ?? editorWorkflowStep.id;
        const editorPromptResult = await appErrAsyncFromThrowable(
          () => {
            return editor({
              message: editorWorkflowStep.message,
              // TODO - inject here the validator
            });
          },
          (err: unknown) =>
            createError("dependency_inquirer_editor_editorPromptError", {
              error: err instanceof Error ? err : null,
            }),
        )();
        if (!editorPromptResult.isOk()) {
          return editorPromptResult;
        }
        const setValueResult = templateVariableContext.setValue(
          templateVariableContextKey,
          // @ts-expect-error
          editorPromptResult.value,
        );
        if (!setValueResult.isOk()) {
          return setValueResult;
        }
        return ok(undefined);
      })
      .with({ type: "select" }, async (selectWorkflowStep) => {
        const templateVariableContextKey =
          selectWorkflowStep.targetVariable ?? selectWorkflowStep.id;
        const selectPromptChoicesResult = await (async () => {
          if (selectWorkflowStep.choices.type === "literalValues") {
            return match(selectWorkflowStep.choices.values)
              .with({ format: "array" }, (arrayValues) =>
                ok(
                  arrayValues.values.map((value) => ({
                    name: String(value),
                    value: value,
                  })),
                ),
              )
              .with({ format: "record" }, (recordValues) =>
                ok(
                  Object.entries(recordValues.values).map(([value, name]) => ({
                    name,
                    value,
                  })),
                ),
              )
              .exhaustive();
          }
          const termResourceResult = resourceContext.loadTerm(selectWorkflowStep.choices.reference);
          if (!termResourceResult.isOk()) {
            return termResourceResult;
          }
          return ok(
            termResourceResult.value.resource.getState().map(({ value, label, description }) => ({
              value,
              description,
              name: label,
            })),
          );
        })();
        if (!selectPromptChoicesResult.isOk()) {
          return selectPromptChoicesResult;
        }
        const selectPromptResult = await appErrAsyncFromThrowable(
          () => {
            return select({
              message: selectWorkflowStep.message,
              // @ts-expect-error
              choices: selectPromptChoicesResult.value,
            });
          },
          (err: unknown) =>
            createError("dependency_inquirer_select_selectPromptError", {
              error: err instanceof Error ? err : null,
            }),
        )();
        if (!selectPromptResult.isOk()) {
          return selectPromptResult;
        }
        const setValueResult = templateVariableContext.setValue(
          templateVariableContextKey,
          // @ts-expect-error
          selectPromptResult.value,
        );
        if (!setValueResult.isOk()) {
          return setValueResult;
        }
        return ok(undefined);
      })
      .with({ type: "checkbox" }, async (checkboxWorkflowStep) => {
        const templateVariableContextKey =
          checkboxWorkflowStep.targetVariable ?? checkboxWorkflowStep.id;
        const checkboxPromptChoicesResult = await (async () => {
          if (checkboxWorkflowStep.choices.type === "literalValues") {
            return match(checkboxWorkflowStep.choices.values)
              .with({ format: "array" }, (arrayValues) =>
                ok(
                  arrayValues.values.map((value) => ({
                    name: String(value),
                    value: value,
                  })),
                ),
              )
              .with({ format: "record" }, (recordValues) =>
                ok(
                  Object.entries(recordValues.values).map(([value, name]) => ({
                    name,
                    value,
                  })),
                ),
              )
              .exhaustive();
          }
          const termResourceResult = resourceContext.loadTerm(
            checkboxWorkflowStep.choices.reference,
          );
          if (!termResourceResult.isOk()) {
            return termResourceResult;
          }
          return ok(
            termResourceResult.value.resource.getState().map(({ value, label, description }) => ({
              value,
              description,
              name: label,
            })),
          );
        })();
        if (!checkboxPromptChoicesResult.isOk()) {
          return checkboxPromptChoicesResult;
        }
        const checkboxPromptResult = await appErrAsyncFromThrowable(
          () => {
            return checkbox({
              message: checkboxWorkflowStep.message,
              // @ts-expect-error
              choices: checkboxPromptChoicesResult.value,
            });
          },
          (err: unknown) =>
            createError("dependency_inquirer_checkbox_checkboxPromptError", {
              error: err instanceof Error ? err : null,
            }),
        )();
        if (!checkboxPromptResult.isOk()) {
          return checkboxPromptResult;
        }
        const setValueResult = templateVariableContext.setValue(
          templateVariableContextKey,
          // @ts-expect-error
          checkboxPromptResult.value,
        );
        if (!setValueResult.isOk()) {
          return setValueResult;
        }
        return ok(undefined);
      })
      .exhaustive();
  };
