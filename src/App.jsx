import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MessageScanner from './components/MessageScanner';
import UrlScanner from './components/UrlScanner';
import SafetyTips from './components/SafetyTips';
import ScanHistory from './components/ScanHistory';
import ScanResult from './components/ScanResult';
import {
  checkBackendHealth,
  clearHistoryApi,
  deleteScanApi,
  fetchHistoryApi,
} from './api/scamguardApi';
import './App.css';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [aiStatus, setAiStatus] = useState({ configured: false, model: 'gemini-2.5-flash' });
  const [apiError, setApiError] = useState('');

  // Load saved scans & Gemini config status from FastAPI (never receives the API key)
  const loadFromBackend = useCallback(async () => {
    setBackendStatus('checking');
    setApiError('');
    try {
      const health = await checkBackendHealth();
      setAiStatus({
        configured: Boolean(health.gemini_configured),
        model: health.gemini_model || 'gemini-2.5-flash',
      });
      const scans = await fetchHistoryApi();
      setHistory(scans);
      setBackendStatus('online');
    } catch (err) {
      setBackendStatus('offline');
      setApiError(err.message);
    }
  }, []);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  // Add a newly analyzed scan returned by FastAPI to the top of history
  const handleSaveScan = (newScan) => {
    setHistory((prev) => [newScan, ...prev]);
    setBackendStatus('online');
    setApiError('');
  };

  // Delete one scan record from SQLite
  const handleDeleteScan = async (id) => {
    try {
      setApiError('');
      await deleteScanApi(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (selectedScan && selectedScan.id === id) {
        setSelectedScan(null);
      }
    } catch (err) {
      setApiError(err.message || 'Could not delete scan record.');
    }
  };

  // Clear all scan records from SQLite
  const handleClearHistory = async () => {
    if (!window.confirm('Clear all saved scan history from SQLite? This cannot be undone.')) {
      return;
    }
    try {
      setApiError('');
      await clearHistoryApi();
      setHistory([]);
      setSelectedScan(null);
    } catch (err) {
      setApiError(err.message || 'Could not clear scan history.');
    }
  };

  // Switch page and smoothly scroll back to top
  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
        isOpen={isMobileMenuOpen}
        onToggle={setIsMobileMenuOpen}
        backendStatus={backendStatus}
        aiStatus={aiStatus}
      />

      <main className="main-content">
        {/* Global Backend Connection / Error Banner */}
        {apiError && (
          <div className="api-alert" role="alert">
            <div className="api-alert-content">
              <AlertCircle size={18} />
              <span>{apiError}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadFromBackend}>
              <RefreshCw size={14} />
              Retry Connection
            </button>
          </div>
        )}

        {activePage === 'dashboard' && (
          <Dashboard
            history={history}
            onNavigate={handleNavigate}
            onInspect={setSelectedScan}
          />
        )}

        {activePage === 'message' && (
          <MessageScanner onSaveScan={handleSaveScan} aiStatus={aiStatus} />
        )}

        {activePage === 'url' && <UrlScanner onSaveScan={handleSaveScan} />}

        {activePage === 'tips' && <SafetyTips />}

        {activePage === 'history' && (
          <ScanHistory
            history={history}
            onInspect={setSelectedScan}
            onDelete={handleDeleteScan}
            onClearAll={handleClearHistory}
          />
        )}

        <footer className="app-footer">
          ScamGuard Full-Stack &bull; React Frontend connected to Python FastAPI, SQLite &amp;
          Google Gemini AI (API key stored securely in backend/.env).
        </footer>
      </main>

      {/* Detail Modal when clicking any item from Dashboard or History */}
      {selectedScan && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Saved scan report"
          onClick={() => setSelectedScan(null)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Saved Scan Report</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="Close report modal"
                onClick={() => setSelectedScan(null)}
              >
                <X size={18} />
                Close
              </button>
            </div>
            <ScanResult result={selectedScan} />
          </div>
        </div>
      )}
    </div>
  );
}
