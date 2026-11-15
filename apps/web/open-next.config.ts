import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext adapter for Cloudflare Workers.
 *
 * Next.js on Cloudflare goes through Workers, not Pages Functions: Pages'
 * `next-on-pages` is in maintenance and forces every dynamic route onto the edge
 * runtime. Workers with `nodejs_compat` runs the app on the Node runtime it was
 * written for, which is what Prisma, Clerk and the LiveKit SDK need.
 */
export default defineCloudflareConfig();
