import { useId, type ComponentProps, type ReactNode } from "react";
import type { FieldError } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { fieldErrorKey } from "../lib/field-error";

interface FieldProps {
  label: string;
  optional?: boolean;
  hint?: string;
  error?: FieldError | undefined;
  /** Takes the remaining width in inline forms. */
  grow?: boolean;
}

interface ControlProps {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** Label, hint and error around a control, wired together for screen readers. */
function Field({
  label,
  optional,
  hint,
  error,
  grow,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const { t } = useTranslation();
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ");

  return (
    <div className={`field${grow ? " field--grow" : ""}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__hint"> ({t("common.optional")})</span>}
      </label>
      {children({
        id,
        className: "field__input",
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
      })}
      {error && (
        <span className="field__error" id={errorId} role="alert">
          {t(fieldErrorKey(error))}
        </span>
      )}
      {hint && (
        <span className="field__hint" id={hintId}>
          {hint}
        </span>
      )}
    </div>
  );
}

// The rest of the props come from React Hook Form's `register`, ref included.

export function TextField({
  label,
  optional,
  hint,
  error,
  grow,
  ...input
}: FieldProps & ComponentProps<"input">) {
  return (
    <Field {...{ label, optional, hint, error, grow }}>
      {(control) => <input type="text" {...input} {...control} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  optional,
  hint,
  error,
  grow,
  ...textarea
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <Field {...{ label, optional, hint, error, grow }}>
      {(control) => <textarea {...textarea} {...control} />}
    </Field>
  );
}

export function SelectField({
  label,
  optional,
  hint,
  error,
  grow,
  ...select
}: FieldProps & ComponentProps<"select">) {
  return (
    <Field {...{ label, optional, hint, error, grow }}>
      {(control) => <select {...select} {...control} />}
    </Field>
  );
}
