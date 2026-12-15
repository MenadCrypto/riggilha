import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Minimal D1 types, so the app also builds on a plain Node server. */
export type D1PreparedStatement = {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
};

export type D1 = {
  prepare(query: string): D1PreparedStatement;
};

export type R2Object = {
  body: ReadableStream;
  httpMetadata?: { contentType?: string };
};

export type R2 = {
  put(key: string, value: Uint8Array | ArrayBuffer | string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<R2Object | null>;
};

export type CFEnv = { DB?: D1; FILES?: R2 };

/** Cloudflare bindings on Freebuff Sites. Returns null on a plain Node server. */
export function cfEnv(): CFEnv | null {
  try {
    const env = (getCloudflareContext() as { env?: CFEnv }).env;
    if (env?.DB && env?.FILES) return env;
  } catch {
    /* plain Node server: no Cloudflare bindings */
  }
  return null;
}
