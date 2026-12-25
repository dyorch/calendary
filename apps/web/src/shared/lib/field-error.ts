import type { FieldError } from "react-hook-form";

/**
 * Translation key for a form error. React Hook Form exposes the Zod issue code
 * as the error type; Zod's own messages are in English, so they are not shown.
 */
export function fieldErrorKey(error: FieldError): string {
  switch (error.type) {
    case "too_small": // empty text
    case "invalid_value": // nothing chosen in a select
      return "validation.required";
    case "too_big":
      return "validation.tooLong";
    default:
      return "validation.invalid";
  }
}
