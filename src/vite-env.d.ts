/// <reference types="vite/client" />
// vite/client also types image imports (*.png, *.svg, ...).

interface ImportMetaEnv {
  /** 'mock' (default) or 'live'. See .env.example. */
  readonly VITE_DATA_SOURCE?: 'mock' | 'live'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
