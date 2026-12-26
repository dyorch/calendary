import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  createEventSchema,
  EVENT_LIMITS,
  EVENT_STYLES,
  EVENT_TYPE_CONFIG,
  EVENT_TYPES,
  EVENT_VISIBILITIES,
  suggestedColor,
  type EventStyle,
  type EventType,
} from "@calendary/shared";
import { EventTypeIcon } from "@/modules/looks";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { TextAreaField, TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { PhotoButton } from "@/shared/components/PhotoButton";
import { RadioTiles } from "@/shared/components/RadioTiles";
import { useCreateEvent, type PublishedEvent } from "../../hooks/useCreateEvent";
import { usePhoto } from "../../hooks/usePhoto";
import { ColorPicker } from "./ColorPicker";
import { EventPreview } from "./EventPreview";
import { StepTitle } from "./StepTitle";

interface CreateEventFormProps {
  initialType: EventType;
  onCreated: (event: PublishedEvent) => void;
}

export function CreateEventForm({ initialType, onCreated }: CreateEventFormProps) {
  const { t } = useTranslation();
  const createEvent = useCreateEvent();
  const photo = usePhoto();
  const { register, handleSubmit, control, setValue, formState } = useForm({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      type: initialType,
      style: EVENT_TYPE_CONFIG[initialType].style,
      color: EVENT_TYPE_CONFIG[initialType].color,
      visibility: "private",
      title: "",
      hostName: "",
      startsAt: "",
      venue: "",
    },
  });
  const { errors } = formState;
  const { field: visibility } = useController({ control, name: "visibility" });
  const values = useWatch({ control });
  const type = values.type ?? initialType;
  const style = values.style ?? EVENT_TYPE_CONFIG[type].style;
  const color = values.color ?? suggestedColor(type, style);

  const chooseStyle = (next: EventStyle, forType: EventType = type) => {
    setValue("style", next);
    setValue("color", suggestedColor(forType, next));
  };
  const chooseType = (next: EventType) => {
    setValue("type", next);
    chooseStyle(EVENT_TYPE_CONFIG[next].style, next);
  };

  const submit = handleSubmit((data) => {
    createEvent.mutate(
      // datetime-local values are in the viewer's timezone; store as UTC ISO.
      {
        input: { ...data, startsAt: new Date(data.startsAt).toISOString() },
        photo: photo.photo,
      },
      { onSuccess: (created) => created && onCreated(created) },
    );
  });

  return (
    <div className="create">
      <form className="create__form" onSubmit={(e) => void submit(e)} noValidate>
        <section className="step">
          <StepTitle id="step-type" number={1}>
            {t("create.stepType")}
          </StepTitle>
          <RadioTiles
            labelledBy="step-type"
            name="event-type"
            className="tiles"
            value={type}
            onChange={chooseType}
            options={EVENT_TYPES.map((option) => ({
              value: option,
              className: "tile--type",
              content: (
                <>
                  <EventTypeIcon type={option} className="tile__icon" />
                  {t(`eventTypes.${option}.label`)}
                </>
              ),
            }))}
          />
        </section>

        <section className="step">
          <StepTitle id="step-style" number={2}>
            {t("create.stepStyle")}
          </StepTitle>
          <RadioTiles
            labelledBy="step-style"
            name="event-style"
            className="tiles"
            value={style}
            onChange={(next) => chooseStyle(next)}
            options={EVENT_STYLES.map((option) => ({
              value: option,
              className: `tile--style tile--${option}`,
              content: t(`styles.${option}.label`),
            }))}
          />
        </section>

        <section className="step">
          <StepTitle id="step-cover" number={3}>
            {t("create.stepCover")}
          </StepTitle>
          <div className="form__actions">
            <PhotoButton
              label={photo.photo ? t("create.changePhoto") : t("create.uploadPhoto")}
              onPick={(file) => void photo.pick(file)}
            />
            {photo.photo && (
              <button className="btn btn--outline" type="button" onClick={photo.clear}>
                {t("create.useDrawing")}
              </button>
            )}
          </div>
          {photo.isUnreadable && (
            <p className="field__error" role="alert">
              {t("create.photoUnreadable")}
            </p>
          )}
          <ColorPicker value={color} onChange={(next) => setValue("color", next)} />
          <a className="btn btn--outline create__see-preview" href="#preview">
            {t("create.seePreview")}
          </a>
        </section>

        <section className="step">
          <StepTitle id="step-details" number={4}>
            {t("create.stepDetails")}
          </StepTitle>
          <div className="form">
            <TextField
              label={t("eventForm.title")}
              error={errors.title}
              placeholder={t(`eventTypes.${type}.titlePlaceholder`)}
              maxLength={EVENT_LIMITS.title}
              {...register("title")}
            />
            <div className="form__pair">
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
            </div>
            <div className="form__pair">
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
            </div>
            <div className="form__pair">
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
            </div>
            <TextAreaField
              label={t("eventForm.description")}
              optional
              error={errors.description}
              maxLength={EVENT_LIMITS.description}
              {...register("description")}
            />
            <HoneypotField {...register("website")} />
          </div>
        </section>

        <section className="step">
          <StepTitle id="step-visibility" number={5}>
            {t("create.stepVisibility")}
          </StepTitle>
          <RadioTiles
            labelledBy="step-visibility"
            name="event-visibility"
            className="tiles tiles--wide"
            value={visibility.value ?? "private"}
            onChange={visibility.onChange}
            options={EVENT_VISIBILITIES.map((option) => ({
              value: option,
              className: "tile--text",
              content: (
                <>
                  <strong>{t(`visibility.${option}.label`)}</strong>
                  <span>{t(`visibility.${option}.description`)}</span>
                </>
              ),
            }))}
          />
        </section>

        {createEvent.isError && <ErrorNotice error={createEvent.error} />}
        <button className="btn btn--accent btn--large" type="submit" disabled={createEvent.isPending}>
          {createEvent.isPending ? t("eventForm.submitting") : t("eventForm.submit")}
        </button>
      </form>

      <EventPreview
        type={type}
        style={style}
        color={color}
        title={values.title ?? ""}
        startsAt={values.startsAt ?? ""}
        venue={values.venue ?? ""}
        photoUrl={photo.previewUrl}
      />
    </div>
  );
}
