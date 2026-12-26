import type { Services } from "../services";

export interface Env {
  DB: D1Database;
  /** Cover photos of the events. */
  COVERS: R2Bucket;
  CLIENT_KEY_SALT: string;
  /** Id of the running deployment; see core/edge-cache. */
  CF_VERSION_METADATA: WorkerVersionMetadata;
}

export interface AppVariables {
  /** Salted hash of the caller's IP; see middleware/client-key. */
  clientKey: string;
  services: Services;
}

export type AppBindings = {
  Bindings: Env;
  Variables: AppVariables;
};
