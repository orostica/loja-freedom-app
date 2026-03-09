/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CATALOGO_API_URL: string
  readonly VITE_LOJA_API_URL: string
  readonly VITE_LOJA_HUB_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
