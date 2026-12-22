import React from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  MessageSquareWarning,
  Link2,
  BookOpen,
  History,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'message', label: 'Message Scanner', icon: MessageSquareWarning },
  { id: 'url', label: 'URL Scanner', icon: Link2 },
  { id: 'tips', label: 'Safety Tips', icon: BookOpen },
  { id: 'history', label: 'Scan History', icon: History },
];

export default function Sidebar({
  activePage,
  onNavigate,
  historyCount,
  isOpen,
  onToggle,
  backendStatus,
  aiStatus,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    if (isOpen) onToggle(false);
  };

  const statusText =
    backendStatus === 'online'
      ? aiStatus?.configured
        ? 'Gemini AI + API Online'
        : 'API Online (Fallback AI)'
      : backendStatus === 'checking'
        ? 'Connecting to API...'
        : 'Backend Offline';

  const statusDesc =
    backendStatus === 'online'
      ? aiStatus?.configured
        ? `Powered by ${aiStatus.model}. Scans are stored safely in SQLite.`
        : 'Add GEMINI_API_KEY to backend/.env to enable Gemini AI message analysis.'
      : backendStatus === 'checking'
        ? 'Checking http://localhost:8000/api/health...'
        : 'Start FastAPI with uvicorn to analyze & save scans in SQLite.';

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="mobile-topbar">
        <div className="mobile-brand">
          <div className="brand-icon">
            <ShieldCheck size={20} />
          </div>
          <span>ScamGuard</span>
        </div>
        <button
          type="button"
          className="menu-btn"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={() => onToggle(!isOpen)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Dark Backdrop when drawer is open on mobile */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={() => onToggle(false)}
      />

      {/* Navigation Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          <div className="brand-text">
            <h1>ScamGuard</h1>
            <span>AI Scam Detection</span>
          </div>
        </div>

        <div className="nav-section-label">Navigation</div>
        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={19} className="nav-icon" />
                <span>{item.label}</span>
                {item.id === 'history' && historyCount > 0 && (
                  <span className="nav-badge">{historyCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">
            <span
              className={`status-dot ${
                backendStatus === 'online'
                  ? 'online'
                  : backendStatus === 'offline'
                    ? 'offline'
                    : 'checking'
              }`}
            />
            {statusText}
          </div>
          <p>{statusDesc}</p>
        </div>
      </aside>
    </>
  );
}
