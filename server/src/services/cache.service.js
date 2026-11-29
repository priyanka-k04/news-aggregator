// In-memory TTL cache storing the PROMISE, so simultaneous requests share one upstream call.
const store = new Map();
const registry = new Map(); // articleId -> article, so summarize/ask/bookmark can look articles up by id

export function remember(key, ttlMs, loader) {
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) return hit.promise;
  const promise = loader().catch((err) => {
    store.delete(key); // never cache failures
    throw err;
  });
  store.set(key, { promise, expires: Date.now() + ttlMs });
  return promise;
}

export const registerArticles = (list) => list.forEach((a) => registry.set(a.id, a));
export const getRegistered = (id) => registry.get(id);