import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { TextField } from "@/shared/components/fields";

const unlockSchema = z.object({ token: z.string().trim().min(1) });

export function UnlockForm({ onUnlock }: { onUnlock: (token: string) => void }) {
  const { t } = useTranslation();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(unlockSchema),
    defaultValues: { token: "" },
  });
  const submit = handleSubmit(({ token }) => onUnlock(token));

  return (
    <form className="card form-inline" onSubmit={(e) => void submit(e)} noValidate>
      <TextField
        label={t("manage.tokenPrompt")}
        grow
        error={formState.errors.token}
        autoComplete="off"
        {...register("token")}
      />
      <button className="btn btn--primary" type="submit">
        {t("manage.unlock")}
      </button>
    </form>
  );
}
