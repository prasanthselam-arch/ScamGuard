// ==========================================================================
// ScamGuard — FastAPI Backend API Client
// --------------------------------------------------------------------------
// All React components call these functions to talk to our Python FastAPI
// backend (which stores scan history inside SQLite).
// ==========================================================================

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Helper wrapper around fetch() with consistent JSON parsing
 * and beginner-friendly error messages.
 */
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new Error(
      'Cannot connect to the ScamGuard backend API. Make sure FastAPI is running on http://localhost:8000.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // If Vite proxy cannot reach FastAPI, it returns 500/502/503 with an empty JSON body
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

/** Check whether the FastAPI backend is reachable. */
export function checkBackendHealth() {
  return request('/health');
}

/** Send a suspicious SMS/WhatsApp/email message to POST /api/analyze/message. */
export function scanMessageApi(message, channel = 'SMS/WhatsApp') {
  return request('/analyze/message', {
    method: 'POST',
    body: JSON.stringify({ message, channel, use_ai: true }),
  });
}

/** Send a website URL to POST /api/analyze/url. */
export function scanUrlApi(url) {
  return request('/analyze/url', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

/** Load scan history from SQLite via GET /api/history. */
export function fetchHistoryApi() {
  return request('/history');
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

