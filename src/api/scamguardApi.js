// ==========================================================================
// ScamGuard — FastAPI Backend API Client
// --------------------------------------------------------------------------
// All React components call these functions to talk to our Python FastAPI
// backend (which stores scan history inside SQLite).
// ==========================================================================

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Helper wrapper around fetch() with a timeout, consistent JSON parsing,
 * and beginner-friendly error messages so the UI never hangs forever on
 * "Connecting to API...".
 */
async function request(path, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error(
        'Backend API timed out. Make sure FastAPI is running on http://localhost:8000 and try again.'
      );
    }
    throw new Error(
      'Cannot connect to the ScamGuard backend API. Make sure FastAPI is running on http://localhost:8000.'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // If Vite proxy cannot reach FastAPI, it returns 500/502/503/504 with an empty JSON body
    if (!data && [500, 502, 503, 504].includes(response.status)) {
      throw new Error(
        'Cannot connect to the ScamGuard backend API. Make sure FastAPI is running on http://localhost:8000.'
      );
    }
    const message =
      (data && (data.detail || data.error)) ||
      `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return data;
}

/** Check whether the FastAPI backend is reachable (fast timeout). */
export function checkBackendHealth() {
  return request('/health', {}, 4000);
}

/** Send a suspicious SMS/WhatsApp/email message to POST /api/analyze/message. */
export function scanMessageApi(message, channel = 'SMS/WhatsApp') {
  return request(
    '/analyze/message',
    {
      method: 'POST',
      body: JSON.stringify({ message, channel, use_ai: true }),
    },
    25000 // Allow extra time when Gemini AI is analyzing the message
  );
}

/** Send a website URL to POST /api/analyze/url. */
export function scanUrlApi(url) {
  return request(
    '/analyze/url',
    {
      method: 'POST',
      body: JSON.stringify({ url }),
    },
    8000
  );
}

/** Load scan history from SQLite via GET /api/history. */
export function fetchHistoryApi() {
  return request('/history', {}, 6000);
}

/** Delete a single scan record by ID from SQLite. */
export function deleteScanApi(scanId) {
  return request(`/history/${scanId}`, {
    method: 'DELETE',
  });
}

/** Clear all scan records from SQLite. */
export function clearHistoryApi() {
  return request('/history', {
    method: 'DELETE',
  });
}
