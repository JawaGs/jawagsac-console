/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_INVENTORY_MANIFEST_URL: string;
  readonly VITE_ORDERS_MANIFEST_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
