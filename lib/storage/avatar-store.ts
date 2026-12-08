/**
 * 头像存储：优先写入 Cloudflare R2（绑定 AVATARS），本地无绑定则返回 null，
 * 由调用方回退为“把 data URI 直接存进数据库”的旧行为。
 *
 * 头像在浏览器端已压成 320×320 JPEG（≤120KB），这里只负责落对象存储。
 */

import { getCfEnv, hasR2 } from "@/lib/cf/env";

const PREFIX = "avatars";
const MAX_BYTES = 200 * 1024;

export function parseDataUri(dataUri: string): { contentType: string; bytes: Uint8Array } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUri);
  if (!match) return null;
  const contentType = match[1];
  const binary = atob(match[2]);
  if (binary.length > MAX_BYTES) return null;
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return { contentType, bytes };
}

export function avatarKeyFor(userId: string, seed: string): string {
  return `${PREFIX}/${userId}-${seed}.jpg`;
}

export async function putAvatar(userId: string, dataUri: string): Promise<string | null> {
  const parsed = parseDataUri(dataUri);
  if (!parsed) return null;
  const env = await getCfEnv();
  if (!hasR2(env)) return null;
  const key = avatarKeyFor(userId, Date.now().toString(36));
  await env.AVATARS.put(key, parsed.bytes, {
    httpMetadata: { contentType: parsed.contentType, cacheControl: "public, max-age=31536000, immutable" },
  });
  return key;
}

export async function readAvatar(key: string): Promise<{ bytes: ArrayBuffer; contentType: string } | null> {
  if (!key.startsWith(`${PREFIX}/`) || key.includes("..")) return null;
  const env = await getCfEnv();
  if (!hasR2(env)) return null;
  const object = await env.AVATARS.get(key);
  if (!object) return null;
  const bytes = await object.arrayBuffer();
  return { bytes, contentType: object.httpMetadata?.contentType ?? "image/jpeg" };
}

export function isAvatarKey(value: string | null | undefined): value is string {
  return Boolean(value && value.startsWith(`${PREFIX}/`));
}

export function avatarPath(key: string): string {
  return `/api/avatar?key=${encodeURIComponent(key)}`;
}
