// ==========================================================================
// ScamGuard — Local Storage Helpers for Scan History
// ==========================================================================

import { analyzeMessage, analyzeUrl } from './scamAnalyzer';

const STORAGE_KEY = 'scamguard_scan_history_v1';

/**
 * Create a few realistic starter scans so the Dashboard & History pages
 * look helpful and informative the very first time a student opens the app.
 */
function createStarterHistory() {
  const now = Date.now();
  const s1 = analyzeMessage(
    'URGENT: Your bank account will be suspended within 24 hours! Verify your KYC immediately and share your OTP at http://secure-bank-kyc-update.xyz/login'
  );
  s1.timestamp = new Date(now - 1000 * 60 * 18).toISOString();

  const s2 = analyzeUrl('https://bit.ly/free-student-bonus-2026');
  s2.timestamp = new Date(now - 1000 * 60 * 95).toISOString();

  const s3 = analyzeUrl('https://github.com/explore');
  s3.timestamp = new Date(now - 1000 * 60 * 60 * 5).toISOString();

  const s4 = analyzeMessage(
    'Hi! Your package from BookStore will arrive tomorrow between 2 PM and 5 PM. Track it inside your official account order page.'
  );
  s4.timestamp = new Date(now - 1000 * 60 * 60 * 24).toISOString();

  return [s1, s2, s3, s4];
}

/**
 * Load saved scans from localStorage (or seed starter data on first visit).
 */
export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createStarterHistory();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persist scan history array to localStorage.
 */
export function saveHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

/**
 * Format an ISO timestamp into a clean human-readable string.
 */
export function formatTimestamp(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

