import React from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Lightbulb,
  Info,
  MessageSquareWarning,
  Link2,
  Sparkles,
} from 'lucide-react';
import RiskGauge from './RiskGauge';
import { getRiskMeta } from '../utils/scamAnalyzer';
import { formatTimestamp } from '../utils/storage';

function getSeverityBadge(severity) {
  if (severity === 'high') return { label: 'High Impact', cls: 'badge-danger' };
  if (severity === 'medium') return { label: 'Medium', cls: 'badge-warn' };
  if (severity === 'low') return { label: 'Low', cls: 'badge-info' };
  return { label: 'Clear', cls: 'badge-safe' };
}

/**
 * Displays the full structured scan report returned by FastAPI / Gemini AI:
 * risk_score (0-100), risk_level (Low/Medium/High), reasons, and safety_tips.
 */
export default function ScanResult({ result }) {
  if (!result) return null;

  const score = result.risk_score ?? result.score ?? 0;
  const risk = getRiskMeta(score);
  const reasons = result.reasons || result.flags || [];
  const safetyTips = result.safety_tips || result.tips || [];
  const riskLevelText = result.risk_level || risk.level;
  const isGemini = result.analysis_engine === 'gemini';
  const VerdictIcon = score >= 70 ? ShieldAlert : score >= 35 ? AlertTriangle : ShieldCheck;

  return (
    <section className="card fade-in" aria-label="Scan result report">
      <div className="card-header">
        <div className="card-title" style={{ flexWrap: 'wrap' }}>
          {result.type === 'message' ? <MessageSquareWarning size={20} /> : <Link2 size={20} />}
          <span>{result.type === 'message' ? 'Message' : 'URL'} Risk Analysis</span>
          <span className={`badge ${risk.badgeClass}`}>Risk Level: {riskLevelText}</span>
          {result.channel && <span className="badge badge-info">{result.channel}</span>}
          {isGemini && (
            <span className="badge badge-ai">
              <Sparkles size={12} />
              Gemini AI
            </span>
          )}
        </div>
        <span className="badge badge-info mono">{formatTimestamp(result.timestamp)}</span>
      </div>

      {/* Show a clear notice when Gemini fell back to offline rules */}
      {result.ai_note && (
        <div className="ai-note-banner" role="status">
          <Info size={16} />
          <span>{result.ai_note}</span>
        </div>
      )}

      <div className="result-grid">
        {/* Left: Risk Score Display (0 to 100) */}
        <RiskGauge score={score} />

        {/* Right: Scam Explanation & Safety Tips */}
        <div className="verdict-summary">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, color: risk.color }}>
            <VerdictIcon size={24} />
            <span>{result.verdict}</span>
          </h3>
          <p>{result.summary}</p>

          <div className="scanned-preview">{result.input}</div>

          {/* Scam Explanation Section */}
          <div className="result-section-title">
            <Info size={16} />
            <span>Scam Explanation &amp; Reasons ({reasons.length})</span>
          </div>
          <div className="flags-list">
            {reasons.map((reason, index) => {
              const badge = getSeverityBadge(reason.severity);
              return (
                <div key={index} className={`flag-item ${reason.severity}`}>
                  <div className="flag-header">
                    <span className="flag-title">{reason.title}</span>
                    <span className={`badge ${badge.cls}`}>{badge.label}</span>
                  </div>
                  <p className="flag-desc">{reason.description}</p>
                  {reason.match && <span className="flag-match">Detected: {reason.match}</span>}
                </div>
              );
            })}
          </div>

          {/* Contextual Safety Tips */}
          <div className="result-section-title">
            <Lightbulb size={16} />
            <span>Recommended Safety Tips</span>
          </div>
          <div className="context-tips-list">
            {safetyTips.map((tip, index) => (
              <div key={index} className="context-tip">
                <Lightbulb size={16} />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
