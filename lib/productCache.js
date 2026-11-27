let serverProductsCache = null;
let lastServerFetchTime = 0;
const SERVER_CACHE_TTL = 15000;

export function getProductsCache() {
  if (serverProductsCache && Date.now() - lastServerFetchTime < SERVER_CACHE_TTL) {
    return serverProductsCache;
  }
  return null;
}

export function setProductsCache(data) {
  serverProductsCache = data;
  lastServerFetchTime = Date.now();
}

export function clearProductsCache() {
  serverProductsCache = null;
  lastServerFetchTime = 0;
}
