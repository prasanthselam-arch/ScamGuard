import React from 'react';
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  Gauge,
  MessageSquareWarning,
  Link2,
  ArrowRight,
  Sparkles,
  BarChart3,
  Clock,
} from 'lucide-react';
import { getRiskMeta } from '../utils/scamAnalyzer';
import { formatTimestamp } from '../utils/storage';

function getItemScore(item) {
  return item.risk_score ?? item.score ?? 0;
}

export default function Dashboard({ history, onNavigate, onInspect }) {
  const totalScans = history.length;
  const highRiskCount = history.filter((item) => getItemScore(item) >= 70).length;
  const suspiciousCount = history.filter((item) => {
    const s = getItemScore(item);
    return s >= 35 && s < 70;
  }).length;
  const safeCount = history.filter((item) => getItemScore(item) < 35).length;
  const avgScore =
    totalScans > 0
      ? Math.round(history.reduce((sum, item) => sum + getItemScore(item), 0) / totalScans)
      : 0;

  const pct = (count) => (totalScans > 0 ? Math.round((count / totalScans) * 100) : 0);
  const recentScans = history.slice(0, 5);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Security Dashboard</h1>
          <p className="page-subtitle">
            Monitor scanned messages and URLs, spot phishing patterns early, and review your
            recent threat activity.
          </p>
        </div>
      </div>

      {/* Hero Welcome Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            ScamGuard Protection Hub
          </div>
          <h2>Stay One Step Ahead of Online Scams</h2>
          <p>
            Paste any suspicious SMS, email, WhatsApp text, or website link to get an instant
            0–100 risk score with clear explanations and practical safety tips.
          </p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('message')}>
            <MessageSquareWarning size={18} />
            Scan Message
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('url')}>
            <Link2 size={18} />
            Scan URL
          </button>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="stats-grid" aria-label="Dashboard statistics">
        <div className="card stat-card card-hover">
          <div className="stat-top">
            <span className="stat-label">Total Scans</span>
            <div className="stat-icon blue">
              <Activity size={19} />
            </div>
          </div>
          <div className="stat-value">{totalScans}</div>
          <span className="stat-note">Messages &amp; URLs analyzed</span>
        </div>

        <div className="card stat-card card-hover">
          <div className="stat-top">
            <span className="stat-label">High-Risk Scams</span>
            <div className="stat-icon danger">
              <ShieldAlert size={19} />
            </div>
          </div>
          <div className="stat-value">{highRiskCount}</div>
          <span className="stat-note">Score 70–100 detected</span>
        </div>

        <div className="card stat-card card-hover">
          <div className="stat-top">
            <span className="stat-label">Safe Results</span>
            <div className="stat-icon safe">
              <ShieldCheck size={19} />
            </div>
          </div>
          <div className="stat-value">{safeCount}</div>
          <span className="stat-note">Score 0–34 low risk</span>
        </div>

        <div className="card stat-card card-hover">
          <div className="stat-top">
            <span className="stat-label">Average Risk Score</span>
            <div className="stat-icon purple">
              <Gauge size={19} />
            </div>
          </div>
          <div className="stat-value">{avgScore}</div>
          <span className="stat-note">Out of 100 risk index</span>
        </div>
      </section>

      {/* Middle Grid: Recent Scans & Distribution */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Clock size={19} />
              <span>Recent Activity</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('history')}
            >
              View All <ArrowRight size={14} />
            </button>
          </div>

          {recentScans.length === 0 ? (
            <div className="empty-state">
              <ShieldCheck size={36} />
              <h3>No scans yet</h3>
              <p>Run your first message or URL scan to see activity here.</p>
            </div>
          ) : (
            <div className="recent-list">
              {recentScans.map((item) => {
                const score = getItemScore(item);
                const risk = getRiskMeta(score);
                const levelText = item.risk_level || risk.level;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="recent-item"
                    onClick={() => onInspect(item)}
                  >
                    <div className="recent-type-icon">
                      {item.type === 'message' ? (
                        <MessageSquareWarning size={17} />
                      ) : (
                        <Link2 size={17} />
                      )}
                    </div>
                    <div className="recent-info">
                      <div className="recent-target">{item.input}</div>
                      <div className="recent-meta">
                        {item.channel || (item.type === 'message' ? 'Message' : 'URL')} &bull;{' '}
                        {formatTimestamp(item.timestamp)}
                      </div>
                    </div>
                    <span className={`badge ${risk.badgeClass}`}>{levelText}</span>
                    <span className="recent-score" style={{ color: risk.color }}>
                      {score}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BarChart3 size={19} />
              <span>Risk Breakdown</span>
            </div>
          </div>

          <div className="dist-list">
            <div className="dist-row">
              <div className="dist-meta">
                <span>High Risk (70–100)</span>
                <span>
                  {highRiskCount} ({pct(highRiskCount)}%)
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill danger" style={{ width: `${pct(highRiskCount)}%` }} />
              </div>
            </div>

            <div className="dist-row">
              <div className="dist-meta">
                <span>Medium Risk (35–69)</span>
                <span>
                  {suspiciousCount} ({pct(suspiciousCount)}%)
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill warn" style={{ width: `${pct(suspiciousCount)}%` }} />
              </div>
            </div>

            <div className="dist-row">
              <div className="dist-meta">
                <span>Low Risk (0–34)</span>
                <span>
                  {safeCount} ({pct(safeCount)}%)
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill safe" style={{ width: `${pct(safeCount)}%` }} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              New to cybersecurity? Review practical rules for spotting fake links and OTP scams.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('tips')}
            >
              Read Safety Tips <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Launch Cards */}
      <section className="quick-actions-grid" aria-label="Quick scanners">
        <button
          type="button"
          className="card card-hover quick-card"
          onClick={() => onNavigate('message')}
        >
          <div className="quick-icon">
            <MessageSquareWarning size={24} />
          </div>
          <div>
            <h3>Message Scanner</h3>
            <p>
              Check SMS, WhatsApp, or email text for urgency, OTP requests, fake prizes, and
              scam phrases.
            </p>
          </div>
        </button>

        <button
          type="button"
          className="card card-hover quick-card"
          onClick={() => onNavigate('url')}
        >
          <div className="quick-icon">
            <Link2 size={24} />
          </div>
          <div>
            <h3>URL Scanner</h3>
            <p>
              Inspect suspicious website links for lookalike domains, HTTP risks, raw IPs, and
              shorteners.
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
