export interface Env {
  DB: D1Database;
  CLIENT_KEY_SALT: string;
}

export interface AppVariables {
  clientKey: string;
}

export type AppBindings = {
  Bindings: Env;
  Variables: AppVariables;
};
