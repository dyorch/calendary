import type { D1Migration } from "@cloudflare/workers-types/experimental";

declare module "cloudflare:test" {
  interface ProvidedEnv {
    DB: D1Database;
    CLIENT_KEY_SALT: string;
    TEST_MIGRATIONS: D1Migration[];
  }
}
