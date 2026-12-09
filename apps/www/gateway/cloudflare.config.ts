import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "cmdk-rnbase-site",
    compatibilityDate: "2026-12-02",
    entrypoint: "./index.mjs",
    workersDev: false,
    previewUrls: false,
    domains: ["cmdk-rnbase.vrcode.io"],
  },
})
