/**
 * 读取 Cloudflare Workers 绑定（D1 / R2 / Workers AI）。
 *
 * 本地 `next dev` / Docker / VM 里 `getCloudflareContext()` 会抛错，
 * 捕获后返回 null，调用方回退到本地实现；Cloudflare Worker 内返回真实绑定。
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

import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getCfEnv(): Promise<CfEnv | null> {
  try {
    const context = await getCloudflareContext({ async: true });
    return (context.env as unknown as CfEnv) ?? null;
  } catch {
    return null;
  }
}

/** 同步读取绑定：D1 客户端需要在模块初始化时同步拿到 env。非 CF 环境返回 null。 */
export function getCfEnvSync(): CfEnv | null {
  try {
    return (getCloudflareContext().env as unknown as CfEnv) ?? null;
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
