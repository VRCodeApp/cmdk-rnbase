import { execFileSync } from "node:child_process"
import { cp, rm, writeFile } from "node:fs/promises"
import { build } from "esbuild"

await rm("dist", { recursive: true, force: true })

const shared = {
  bundle: true,
  platform: "neutral",
  packages: "external",
  jsx: "automatic",
  logLevel: "info",
}

await Promise.all([
  build({ ...shared, entryPoints: ["packages/core/src/index.tsx"], format: "esm", outfile: "dist/index.js" }),
  build({ ...shared, entryPoints: ["packages/core/src/index.tsx"], format: "cjs", outfile: "dist/index.cjs" }),
  build({
    ...shared,
    entryPoints: ["packages/core/src/index.native.tsx"],
    format: "esm",
    outfile: "dist/index.native.js",
    resolveExtensions: [".native.ts", ".tsx", ".ts", ".js"],
  }),
])

for (const target of ["web", "native"]) {
  execFileSync("node_modules/.bin/tsc", ["-p", `tsconfig.${target}.json`], { stdio: "inherit" })
}

await cp("dist/types/web", "dist/types/cjs", { recursive: true })
await writeFile("dist/types/cjs/package.json", '{"type":"commonjs"}\n')
