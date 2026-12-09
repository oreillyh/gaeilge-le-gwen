/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the admin API, e.g. https://api.example.com/api. Defaults to http://localhost:5001/api. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Replaced at build time (vite.config.ts): whether the admin is built into the app. */
declare const __ADMIN_ENABLED__: boolean;
