// OpenNext config for deploying this Next.js site to Cloudflare Workers.
// Pages are cached in the Worker's static assets (free, no R2 bucket needed). Trade-off:
// pages that revalidate (home, journal) refresh on each deploy, not on a timer.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
	incrementalCache: staticAssetsIncrementalCache,
});
