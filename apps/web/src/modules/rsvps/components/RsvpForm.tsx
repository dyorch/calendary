import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { RSVP_LIMITS, rsvpSchema, type RsvpDto } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { SelectField, TextAreaField, TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { useSubmitRsvp } from "../hooks/useSubmitRsvp";

const GUEST_OPTIONS = [0, 1, 2, 3, 4, 5];

interface RsvpFormProps {
  slug: string;
  /** Previous answer to edit, or null for a first one. */
  current: RsvpDto | null;
}

export function RsvpForm({ slug, current }: RsvpFormProps) {
  const { t } = useTranslation();
  const submitRsvp = useSubmitRsvp(slug);
  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      name: current?.name ?? "",
      attending: current?.attending ?? true,
      guests: current?.guests ?? 0,
      message: current?.message ?? "",
    },
  });
  const { errors } = formState;
  // Radio inputs only speak strings, and this field is a boolean.
  const { field: attending } = useController({ control, name: "attending" });
  const isAttending = useWatch({ control, name: "attending" });
  const saved = submitRsvp.data?.rsvp;

  const submit = handleSubmit((values) => submitRsvp.mutate(values));

  return (
    <>
      {saved && (
        <div className="notice" role="status">
          {saved.attending
            ? t("rsvp.thanksYes", { name: saved.name })
            : t("rsvp.thanksNo", { name: saved.name })}
        </div>
      )}
      {submitRsvp.isError && <ErrorNotice error={submitRsvp.error} />}

      <form className="card form-grid" onSubmit={(e) => void submit(e)} noValidate>
        <TextField
          label={t("rsvp.name")}
          error={errors.name}
          maxLength={RSVP_LIMITS.name}
          {...register("name")}
        />

        <fieldset className="field field--choices">
          <legend className="field__label">{t("rsvp.attending")}</legend>
          <label className="choice">
            <input
              ref={attending.ref}
              type="radio"
              name={attending.name}
              checked={isAttending}
              onChange={() => attending.onChange(true)}
            />
            <span>{t("rsvp.attendingYes")}</span>
          </label>
          <label className="choice">
            <input
              type="radio"
              name={attending.name}
              checked={!isAttending}
              onChange={() => attending.onChange(false)}
            />
            <span>{t("rsvp.attendingNo")}</span>
          </label>
        </fieldset>

        {isAttending && (
          <SelectField
            label={t("rsvp.guests")}
            error={errors.guests}
            {...register("guests", { valueAsNumber: true })}
          >
            {GUEST_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </SelectField>
        )}

        <TextAreaField
          label={t("rsvp.message")}
          optional
          error={errors.message}
          maxLength={RSVP_LIMITS.message}
          {...register("message")}
        />
        <HoneypotField {...register("website")} />

        <button className="btn btn--primary" type="submit" disabled={submitRsvp.isPending}>
          {submitRsvp.isPending
            ? t("rsvp.submitting")
            : current
              ? t("rsvp.update")
              : t("rsvp.submit")}
        </button>
      </form>
    </>
  );
}
