import React, { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  Eye,
  History,
  MessageSquareWarning,
  Link2,
  Sparkles,
} from 'lucide-react';
import { getRiskMeta } from '../utils/scamAnalyzer';
import { formatTimestamp } from '../utils/storage';

function getItemScore(item) {
  return item.risk_score ?? item.score ?? 0;
}

export default function ScanHistory({ history, onInspect, onDelete, onClearAll }) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const score = getItemScore(item);
      const matchesQuery = item.input.toLowerCase().includes(query.trim().toLowerCase());
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const riskKey = getRiskMeta(score).key;
      const matchesRisk = riskFilter === 'all' || riskKey === riskFilter;
      return matchesQuery && matchesType && matchesRisk;
    });
  }, [history, query, typeFilter, riskFilter]);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Scan History</h1>
          <p className="page-subtitle">
            Review past message and URL checks saved in SQLite on the backend. Click any entry
            to view its full risk score and explanation.
          </p>
        </div>

        {history.length > 0 && (
          <button type="button" className="btn btn-danger btn-sm" onClick={onClearAll}>
            <Trash2 size={15} />
            Clear All History
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="history-controls">
        <div className="search-box">
          <Search size={17} />
          <input
            type="text"
            className="input-text"
            placeholder="Search scanned text or URL..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="input-select filter-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by scan type"
        >
          <option value="all">All Types</option>
          <option value="message">Messages</option>
          <option value="url">URLs</option>
        </select>

        <select
          className="input-select filter-select"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          aria-label="Filter by risk level"
        >
          <option value="all">All Risk Levels</option>
          <option value="danger">High (70–100)</option>
          <option value="warn">Medium (35–69)</option>
          <option value="safe">Low (0–34)</option>
        </select>
      </div>

      {/* History List */}
      <section className="card">
        {filteredHistory.length === 0 ? (
          <div className="empty-state">
            <History size={40} />
            <h3>{history.length === 0 ? 'No scan history yet' : 'No matching scans found'}</h3>
            <p>
              {history.length === 0
                ? 'Scanned messages and URLs will appear here automatically.'
                : 'Try adjusting your search query or filters.'}
            </p>
          </div>
        ) : (
          <div className="history-list">
            {filteredHistory.map((item) => {
              const score = getItemScore(item);
              const risk = getRiskMeta(score);
              const levelText = item.risk_level || risk.level;
              return (
                <article key={item.id} className="history-item">
                  <div className={`history-score-box ${risk.key}`} title={`Risk Score: ${score}/100`}>
                    {score}
                  </div>

                  <div className="history-main">
                    <div className="history-top-meta">
                      <span className="badge badge-info">
                        {item.type === 'message' ? (
                          <MessageSquareWarning size={12} />
                        ) : (
                          <Link2 size={12} />
                        )}
                        {item.channel || (item.type === 'message' ? 'Message' : 'URL')}
                      </span>
                      <span className={`badge ${risk.badgeClass}`}>{levelText}</span>
                      {item.analysis_engine === 'gemini' && (
                        <span className="badge badge-ai">
                          <Sparkles size={11} />
                          Gemini AI
                        </span>
                      )}
                    </div>

                    <div className="history-target">{item.input}</div>
                    <div className="history-time">
                      {item.verdict} &bull; {formatTimestamp(item.timestamp)}
                    </div>
                  </div>

                  <div className="history-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onInspect(item)}
                    >
                      <Eye size={14} />
                      Details
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      aria-label="Delete scan entry"
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
