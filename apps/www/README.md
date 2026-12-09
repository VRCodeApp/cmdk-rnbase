# cmdk-rnbase website

This Expo Router app imports `cmdk-rnbase` from the repository root and uses its checked-in web build. Run these commands from a full clone. The website uses Bun 1.4.5 and a [Node version supported by Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).

```sh
cd apps/www
bun install --frozen-lockfile
bun run check
bun run dev
```

The website only targets web. If you change the library implementation, rebuild its checked-in output from the repository root before exporting the site.

## Production export

```sh
cd apps/www
bun install --frozen-lockfile
bun run check
bun run build
bun run serve
```

The static site is in `apps/www/dist/`. The local preview defaults to http://localhost:8081. See the [Expo Hosting guide](https://docs.expo.dev/eas/hosting/get-started/).

## Deployment

From `apps/www`, a member of the linked `@improvelabs/cmdk-rnbase` project can publish the export with `eas deploy --prod`. Check `https://cmdk-rnbase.expo.app/` after deployment.

The public `cmdk-rnbase.vrcode.io` hostname uses the separate [Cloudflare Worker](gateway/index.mjs) configured in [gateway/cloudflare.config.ts](gateway/cloudflare.config.ts). It forwards page and asset requests to the production Expo Hosting URL. Routine site updates use EAS Hosting.

The gateway is a standalone npm package with its own lockfile. The [Cloudflare CLI](https://developers.cloudflare.com/cf/) builds it with Vite+ and the Cloudflare Vite plugin, and needs Node.js 22.23, 24.22 or 26.12 or newer. To deploy changes to the gateway itself, with access to the `vrcode.io` zone:

```sh
cd apps/www/gateway
npm ci
npx cf auth login
npm run deploy
```

`npm run dev` runs the gateway locally, `npm run check` type-checks its configuration, and `npx cf deploy --dry-run` builds it and lists what a deploy would upload without uploading anything.
