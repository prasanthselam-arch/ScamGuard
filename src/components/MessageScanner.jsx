import React, { useState } from 'react';
import {
  MessageSquareWarning,
  ScanSearch,
  RotateCcw,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_MESSAGES } from '../data/sampleData';
import { scanMessageApi } from '../api/scamguardApi';
import ScanResult from './ScanResult';

const CHANNELS = ['SMS', 'WhatsApp', 'Email', 'Other'];

export default function MessageScanner({ onSaveScan, aiStatus }) {
  const [text, setText] = useState('');
  const [channel, setChannel] = useState('SMS');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleScan = async (event) => {
    event.preventDefault();
    if (text.trim().length < 8) {
      setError('Please enter at least 8 characters of the message you want to check.');
      return;
    }

    setError('');
    setIsScanning(true);

    try {
      const scanResult = await scanMessageApi(text, channel);
      setResult(scanResult);
      onSaveScan(scanResult);
    } catch (err) {
      setError(err.message || 'Unable to analyze the message right now.');
      setResult(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoadSample = (sampleText) => {
    setText(sampleText);
    setError('');
    setResult(null);
  };

  const handleReset = () => {
    setText('');
    setError('');
    setResult(null);
  };

  return (
    <div className="scanner-layout fade-in">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Message Scanner</h1>
          <p className="page-subtitle">
            Paste any SMS, WhatsApp, or email message below. Gemini AI explains suspicious
            language, fraud attempts, and safety steps in simple English.
          </p>
        </div>
        <span className={`badge ${aiStatus?.configured ? 'badge-ai' : 'badge-info'}`}>
          <Sparkles size={13} />
          {aiStatus?.configured
            ? `Gemini AI Ready (${aiStatus.model})`
            : 'Offline Fallback Mode'}
        </span>
      </div>

      <form className="card" onSubmit={handleScan}>
        {/* Message Channel Selector */}
        <div className="channel-row" role="group" aria-label="Message source channel">
          <span className="channel-label">Source:</span>
          {CHANNELS.map((item) => (
            <button
              key={item}
              type="button"
              className={`channel-pill ${channel === item ? 'active' : ''}`}
              onClick={() => setChannel(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <label htmlFor="message-input" className="form-label">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <MessageSquareWarning size={17} />
            Suspicious {channel} Message
          </span>
          <span className="char-count">{text.length} chars</span>
        </label>

        <textarea
          id="message-input"
          className="input-textarea"
          placeholder={`Paste a suspicious ${channel} message here...`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
        />

        {error && (
          <div className="error-msg" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="scanner-actions">
          <div className="action-buttons">
            <button type="submit" className="btn btn-primary" disabled={isScanning}>
              {isScanning ? (
                <>
                  <span className="spinner" />
                  {aiStatus?.configured ? 'Analyzing with Gemini AI...' : 'Analyzing Message...'}
                </>
              ) : (
                <>
                  <ScanSearch size={18} />
                  Analyze Message
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleReset}
              disabled={isScanning && !text}
            >
              <RotateCcw size={16} />
              Clear
            </button>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
            API key stays hidden in backend/.env. Results save to SQLite.
          </span>
        </div>

        {/* Sample test buttons for beginners */}
        <div className="samples-row">
          <div className="samples-label">Try a Sample Message</div>
          <div className="sample-chips">
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                className="sample-chip"
                onClick={() => handleLoadSample(sample.text)}
              >
                <Sparkles size={13} />
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Risk Score + Scam Explanation + Safety Tips */}
      {result && <ScanResult result={result} />}
    </div>
  );
}
