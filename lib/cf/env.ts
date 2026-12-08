/**
 * 读取 Cloudflare Workers 绑定（D1 / R2 / Workers AI）。
 *
 * 本地 `next dev` / Docker / VM 里没有 `@opennextjs/cloudflare`，动态 import 会失败，
 * 于是返回 null，调用方回退到本地实现。该包已在 next.config.ts 的
 * `serverExternalPackages` 中声明为外部依赖，所以本地构建不会因为缺少它而失败。
 */

export type D1Like = { prepare: (sql: string) => unknown };
export type AiLike = {
  run: (model: string, input: Record<string, unknown>, options?: Record<string, unknown>) => Promise<unknown>;
};
export type R2Like = {
  put: (key: string, value: ArrayBuffer | Uint8Array | string, options?: Record<string, unknown>) => Promise<unknown>;
  get: (key: string) => Promise<
    | null
    | {
        body: ReadableStream | null;
        httpMetadata?: { contentType?: string };
        arrayBuffer: () => Promise<ArrayBuffer>;
      }
  >;
  delete: (key: string) => Promise<void>;
};

export type CfEnv = {
  DB?: D1Like;
  AI?: AiLike;
  AVATARS?: R2Like;
  ASR_PROVIDER?: string;
  DATABASE_URL?: string;
  [key: string]: unknown;
};

// 用变量拼出包名：本地没有安装 @opennextjs/cloudflare，静态 import 会让 typecheck/打包失败。
// 该包已在 next.config.ts 的 serverExternalPackages 中声明为外部依赖。
const OPEN_NEXT_MODULE = ["@opennextjs", "cloudflare"].join("/");

type CloudflareModule = {
  getCloudflareContext?: (options?: unknown) => { env?: CfEnv } | Promise<{ env?: CfEnv }>;
};

export async function getCfEnv(): Promise<CfEnv | null> {
  try {
    const mod = (await import(/* webpackIgnore: true */ OPEN_NEXT_MODULE)) as CloudflareModule;
    const context = await mod.getCloudflareContext?.({ async: true });
    return context?.env ?? null;
  } catch {
    return null;
  }
}

/** 同步读取绑定：D1 客户端需要在模块初始化时同步拿到 env。非 CF 环境返回 null。 */
export function getCfEnvSync(): CfEnv | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require(OPEN_NEXT_MODULE) as CloudflareModule;
    const context = mod.getCloudflareContext?.({ async: false }) as { env?: CfEnv } | undefined;
    return context?.env ?? null;
  } catch {
    return null;
  }
}

export function hasWorkersAi(env: CfEnv | null): env is CfEnv & { AI: AiLike } {
  return Boolean(env?.AI && typeof env.AI.run === "function");
}

export function hasR2(env: CfEnv | null): env is CfEnv & { AVATARS: R2Like } {
  return Boolean(env?.AVATARS && typeof env.AVATARS.put === "function");
}

export function hasD1(env: CfEnv | null): env is CfEnv & { DB: D1Like } {
  return Boolean(env?.DB && typeof env.DB.prepare === "function");
}
