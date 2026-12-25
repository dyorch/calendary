import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  createEventSchema,
  EVENT_LIMITS,
  EVENT_TYPES,
  type CreateEventResult,
} from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { SelectField, TextAreaField, TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { useCreateEvent } from "../hooks/useCreateEvent";

// The API falls back to "general" when the type is missing; people must choose.
const formSchema = createEventSchema.extend({ type: z.enum(EVENT_TYPES) });

interface CreateEventFormProps {
  onCreated: (result: CreateEventResult) => void;
}

export function CreateEventForm({ onCreated }: CreateEventFormProps) {
  const { t } = useTranslation();
  const createEvent = useCreateEvent();
  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(formSchema),
  });
  const { errors } = formState;
  const type = useWatch({ control, name: "type" });

  const submit = handleSubmit((values) => {
    createEvent.mutate(
      // datetime-local values are in the viewer's timezone; store as UTC ISO.
      { ...values, startsAt: new Date(values.startsAt).toISOString() },
      { onSuccess: (result) => result && onCreated(result) },
    );
  });

  return (
    <form className="card form-grid" onSubmit={(e) => void submit(e)} noValidate>
      {createEvent.isError && <ErrorNotice error={createEvent.error} />}

      <SelectField
        label={t("eventForm.type")}
        error={errors.type}
        defaultValue=""
        {...register("type")}
      >
        <option value="" disabled>
          {t("eventForm.typePlaceholder")}
        </option>
        {EVENT_TYPES.map((option) => (
          <option key={option} value={option}>
            {t(`eventTypes.${option}.label`)}
          </option>
        ))}
      </SelectField>
      <TextField
        label={t("eventForm.title")}
        error={errors.title}
        placeholder={t(`eventTypes.${type || "general"}.titlePlaceholder`)}
        maxLength={EVENT_LIMITS.title}
        {...register("title")}
      />
      <TextField
        label={t("eventForm.hostName")}
        error={errors.hostName}
        maxLength={EVENT_LIMITS.hostName}
        {...register("hostName")}
      />
      <TextField
        label={t("eventForm.startsAt")}
        hint={t("eventForm.startsAtHint")}
        error={errors.startsAt}
        type="datetime-local"
        {...register("startsAt")}
      />
      <TextField
        label={t("eventForm.venue")}
        optional
        error={errors.venue}
        maxLength={EVENT_LIMITS.venue}
        {...register("venue")}
      />
      <TextField
        label={t("eventForm.address")}
        optional
        error={errors.address}
        maxLength={EVENT_LIMITS.address}
        {...register("address")}
      />
      <TextField
        label={t("eventForm.mapsUrl")}
        optional
        error={errors.mapsUrl}
        type="url"
        maxLength={EVENT_LIMITS.mapsUrl}
        {...register("mapsUrl")}
      />
      <TextField
        label={t("eventForm.dressCode")}
        optional
        error={errors.dressCode}
        maxLength={EVENT_LIMITS.dressCode}
        {...register("dressCode")}
      />
      <TextAreaField
        label={t("eventForm.description")}
        optional
        error={errors.description}
        maxLength={EVENT_LIMITS.description}
        {...register("description")}
      />
      <HoneypotField {...register("website")} />

      <button className="btn btn--primary" type="submit" disabled={createEvent.isPending}>
        {createEvent.isPending ? t("eventForm.submitting") : t("eventForm.submit")}
      </button>
    </form>
  );
}
