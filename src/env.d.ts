interface ImportMetaEnv {
  /** Inyectadas en astro.config.ts al compilar (traza de versión en el pie). */
  readonly PUBLIC_BUILD_TIME: string;
  readonly PUBLIC_BUILD_REF: string;
  readonly PUBLIC_LANZADO?: string;
}
