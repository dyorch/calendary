import type { D1Migration } from "@cloudflare/workers-types/experimental";

declare module "cloudflare:test" {
  interface ProvidedEnv {
    DB: D1Database;
    COVERS: R2Bucket;
    CLIENT_KEY_SALT: string;
    CF_VERSION_METADATA: WorkerVersionMetadata;
    TEST_MIGRATIONS: D1Migration[];
  }
}
