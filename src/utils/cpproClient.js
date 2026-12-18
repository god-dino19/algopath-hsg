import { CPPRO_BASE_URL } from './cppro';

/**
 * Shared in-memory JSON cache to avoid duplicate network fetches across tab/exam switches.
 * Keys are absolute URLs like `/data/cppro/catalog.json`, `/data/cppro/exams/136.json`, etc.
 */
export const cpproMemoryCache = new Map();
const cpproInFlight = new Map();

/**
 * Fetch JSON with in-memory Map caching, in-flight deduplication, and AbortController support.
 * Returns `{ status: 'ok', data }` or `{ status: 'not_found' }` on 404.
 * Rethrows AbortError untouched so callers can silently ignore cancelled requests.
 *
 * @param {string} url
 * @param {{ signal?: AbortSignal, cache?: Map<string, any> }} [options]
 */
export async function fetchCpproJson(url, { signal, cache = cpproMemoryCache } = {}) {
  if (cache.has(url)) {
    return cache.get(url);
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // If no custom cache is passed and an identical request is already in flight, reuse it.
  if (cache === cpproMemoryCache && cpproInFlight.has(url)) {
    const sharedPromise = cpproInFlight.get(url);
    if (!signal) return sharedPromise;
    return new Promise((resolve, reject) => {
      const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
      signal.addEventListener('abort', onAbort, { once: true });
      sharedPromise.then(
        (val) => {
          signal.removeEventListener('abort', onAbort);
          resolve(val);
        },
        (err) => {
          signal.removeEventListener('abort', onAbort);
          reject(err);
        }
      );
    });
  }

  const requestPromise = (async () => {
    const response = await fetch(url, {
      signal: cache === cpproMemoryCache ? undefined : signal,
      headers: { Accept: 'application/json' },
    });

    if (response.status === 404) {
      const result = { status: 'not_found', data: null };
      cache.set(url, result);
      return result;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} khi tải dữ liệu (${url})`);
    }

    // Guard against SPA fallback returning HTML instead of JSON for missing static files
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const result = { status: 'not_found', data: null };
      cache.set(url, result);
      return result;
    }

    const data = await response.json();
    const result = { status: 'ok', data };
    cache.set(url, result);
    return result;
  })();

  if (cache === cpproMemoryCache) {
    cpproInFlight.set(url, requestPromise);
    requestPromise.finally(() => {
      cpproInFlight.delete(url);
    });
  }

  if (!signal || cache !== cpproMemoryCache) {
    return requestPromise;
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    requestPromise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

export async function fetchCategories({ signal, cache = cpproMemoryCache } = {}) {
  const res = await fetchCpproJson(`${CPPRO_BASE_URL}/categories.json`, { signal, cache });
  if (res.status !== 'ok' || !Array.isArray(res.data)) {
    throw new Error('Không thể tải danh mục kỳ thi.');
  }
  return res.data;
}

export async function fetchCatalog({ signal, cache = cpproMemoryCache } = {}) {
  const res = await fetchCpproJson(`${CPPRO_BASE_URL}/catalog.json`, { signal, cache });
  if (res.status !== 'ok' || !Array.isArray(res.data)) {
    throw new Error('Không thể tải danh sách đề thi.');
  }
  return res.data;
}

export async function fetchExamProblems(problemsFile, { signal, cache = cpproMemoryCache } = {}) {
  const cleanPath = String(problemsFile || '').replace(/^\/+/, '');
  const res = await fetchCpproJson(`${CPPRO_BASE_URL}/${cleanPath}`, { signal, cache });
  if (res.status === 'not_found') {
    return { status: 'not_found', data: [] };
  }
  if (!Array.isArray(res.data)) {
    throw new Error('Dữ liệu danh sách bài không hợp lệ.');
  }
  return { status: 'ok', data: res.data };
}

export async function fetchProblemDetail(publicSlug, { signal, cache = cpproMemoryCache } = {}) {
  const cleanSlug = encodeURIComponent(String(publicSlug || '').trim());
  const res = await fetchCpproJson(`${CPPRO_BASE_URL}/problems/${cleanSlug}.json`, { signal, cache });
  return res;
}

export async function fetchAnalysisSummary({ signal, cache = cpproMemoryCache } = {}) {
  return fetchCpproJson(`${CPPRO_BASE_URL}/analysis/summary.json`, { signal, cache });
}

export async function fetchAnalysisArchetypes({ signal, cache = cpproMemoryCache } = {}) {
  return fetchCpproJson(`${CPPRO_BASE_URL}/analysis/archetypes.json`, { signal, cache });
}

export async function fetchProblemTags({ signal, cache = cpproMemoryCache } = {}) {
  return fetchCpproJson(`${CPPRO_BASE_URL}/analysis/problem_tags.json`, { signal, cache });
}
