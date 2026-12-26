import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { RSVP_LIMITS, rsvpSchema, type RsvpDto } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { TextAreaField, TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { Stepper } from "@/shared/components/Stepper";
import { useSubmitRsvp } from "../hooks/useSubmitRsvp";

interface RsvpFormProps {
  slug: string;
  /** Previous answer to edit, or null for a first one. */
  current: RsvpDto | null;
  /** An elegant invitation does not ask like a birthday one. */
  tone: "formal" | "friendly";
}

export function RsvpForm({ slug, current, tone }: RsvpFormProps) {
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
  const { field: guests } = useController({ control, name: "guests" });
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

      <form className="form" onSubmit={(e) => void submit(e)} noValidate>
        <TextField
          label={t("rsvp.name")}
          error={errors.name}
          maxLength={RSVP_LIMITS.name}
          {...register("name")}
        />

        <fieldset className="answer">
          <legend className="visually-hidden">{t("rsvp.attending")}</legend>
          <label className="answer__option">
            <input
              ref={attending.ref}
              type="radio"
              name={attending.name}
              checked={isAttending}
              onChange={() => attending.onChange(true)}
            />
            <span>{t(`rsvp.${tone}.yes`)}</span>
          </label>
          <label className="answer__option">
            <input
              type="radio"
              name={attending.name}
              checked={!isAttending}
              onChange={() => attending.onChange(false)}
            />
            <span>{t(`rsvp.${tone}.no`)}</span>
          </label>
        </fieldset>

        {isAttending && (
          <Stepper
            label={t("rsvp.guests")}
            decreaseLabel={t("rsvp.guestsRemove")}
            increaseLabel={t("rsvp.guestsAdd")}
            value={guests.value ?? 0}
            min={0}
            max={RSVP_LIMITS.guests}
            onChange={guests.onChange}
          />
        )}

        <TextAreaField
          label={t("rsvp.message")}
          optional
          error={errors.message}
          maxLength={RSVP_LIMITS.message}
          {...register("message")}
        />
        <HoneypotField {...register("website")} />

        <button className="btn btn--cta" type="submit" disabled={submitRsvp.isPending}>
          {submitRsvp.isPending
            ? t("rsvp.submitting")
            : current
              ? t("rsvp.update")
              : isAttending
                ? t("rsvp.submit")
                : t("rsvp.submitNo")}
        </button>
      </form>
    </>
  );
}
