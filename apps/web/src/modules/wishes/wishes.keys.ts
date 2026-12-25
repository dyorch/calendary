import { eventScope } from "@/shared/lib/query-keys";

export const wishKeys = {
  list: (slug: string) => [...eventScope(slug), "wishes"] as const,
};
