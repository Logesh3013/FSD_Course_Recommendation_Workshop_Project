const CACHE_KEY = "crp_dashboard_prefetch_v1";

/**
 * After saving interests, the server returns dashboard payloads in one response.
 * We stash them here so Dashboard / Recommended render on first paint without waiting.
 */
export function writeDashboardCache(userId, payload) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        userId: String(userId),
        ts: Date.now(),
        ...payload,
      })
    );
  } catch {
    /* ignore quota / private mode */
  }
}

export function readDashboardCache(userId) {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (o.userId !== String(userId)) return null;
    if (Date.now() - o.ts > 10 * 60 * 1000) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return o;
  } catch {
    return null;
  }
}

export function clearDashboardCache() {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
