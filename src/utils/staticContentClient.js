const jsonCache = new Map();
const inFlightRequests = new Map();

async function fetchCachedJson(url, { signal } = {}) {
  if (jsonCache.has(url)) {
    return jsonCache.get(url);
  }

  let basePromise = inFlightRequests.get(url);
  if (!basePromise) {
    basePromise = fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} khi tải ${url}`);
        }
        return res.json();
      })
      .then((data) => {
        jsonCache.set(url, data);
        return data;
      })
      .finally(() => {
        inFlightRequests.delete(url);
      });
    inFlightRequests.set(url, basePromise);
  }

  if (!signal) return basePromise;

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    basePromise.then(
      (data) => {
        signal.removeEventListener('abort', onAbort);
        resolve(data);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

export function fetchLessonDetail(lessonId, options = {}) {
  const safeId = encodeURIComponent(String(lessonId || ''));
  return fetchCachedJson(`/data/lessons/${safeId}.json`, options);
}

export function fetchHandbookData(options = {}) {
  return fetchCachedJson('/data/handbook.json', options);
}

export function fetchPracticeTinData(options = {}) {
  return fetchCachedJson('/data/practice_tin.json', options);
}

export function clearStaticContentCache() {
  jsonCache.clear();
  inFlightRequests.clear();
}
