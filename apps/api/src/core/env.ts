import type { Services } from "../services";

export interface Env {
  DB: D1Database;
  CLIENT_KEY_SALT: string;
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
