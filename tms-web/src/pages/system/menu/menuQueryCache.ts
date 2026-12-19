import { getMenus } from "@/api/menu"

type CacheEntry = { expireAt: number; data: unknown }

const TTL_MS = 30_000
const cache = new Map<string, CacheEntry>()
const pending = new Map<string, Promise<unknown>>()

function cacheKey(data?: Record<string, unknown>) {
  return JSON.stringify(data ?? {})
}

/** 菜单 pageQuery 短缓存：相同参数 30s 内复用，写操作后清掉 */
export async function getMenusCached<T = Record<string, unknown>>(
  data?: Record<string, unknown>,
): Promise<T[]> {
  const key = cacheKey(data)
  const hit = cache.get(key)
  if (hit && hit.expireAt > Date.now()) {
    return hit.data as T[]
  }

  const inflight = pending.get(key)
  if (inflight) return inflight as Promise<T[]>

  const req = getMenus<T>(data)
    .then((res) => {
      cache.set(key, { data: res, expireAt: Date.now() + TTL_MS })
      return res
    })
    .finally(() => {
      pending.delete(key)
    })

  pending.set(key, req as Promise<unknown>)
  return req
}

export function clearMenuQueryCache() {
  cache.clear()
  pending.clear()
}
