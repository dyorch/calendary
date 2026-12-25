import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { WISH_LIMITS, wishSchema } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { TextAreaField, TextField } from "@/shared/components/fields";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { usePostWish } from "../hooks/usePostWish";

export function WishForm({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const postWish = usePostWish(slug);
  const { register, handleSubmit, resetField, formState } = useForm({
    resolver: zodResolver(wishSchema),
    defaultValues: { name: "", message: "" },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    // The name stays, in case the same guest writes again.
    postWish.mutate(values, { onSuccess: () => resetField("message") }),
  );

  return (
    <>
      {postWish.isError && <ErrorNotice error={postWish.error} />}
      <form className="card form-inline" onSubmit={(e) => void submit(e)} noValidate>
        <TextField
          label={t("wishes.name")}
          error={errors.name}
          maxLength={WISH_LIMITS.name}
          {...register("name")}
        />
        <TextAreaField
          label={t("wishes.message")}
          grow
          error={errors.message}
          maxLength={WISH_LIMITS.message}
          {...register("message")}
        />
        <HoneypotField {...register("website")} />
        <button className="btn btn--primary" type="submit" disabled={postWish.isPending}>
          {postWish.isPending ? t("wishes.submitting") : t("wishes.submit")}
        </button>
      </form>
    </>
  );
}
