// OpenNext Cloudflare 配置。
// 该文件只在 `npx opennextjs-cloudflare build/deploy` 时读取，不参与 `next build`。
// 若需要 ISR / R2 增量缓存，再引入 @opennextjs/cloudflare 的 r2IncrementalCache；
// 本项目所有页面都是 force-dynamic 或 SSR，默认不缓存。
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
