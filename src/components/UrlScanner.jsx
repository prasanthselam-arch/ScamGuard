import React, { useState } from 'react';
import { Link2, ScanSearch, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import { SAMPLE_URLS } from '../data/sampleData';
import { scanUrlApi } from '../api/scamguardApi';
import ScanResult from './ScanResult';

export default function UrlScanner({ onSaveScan }) {
  const [urlInput, setUrlInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleScan = async (event) => {
    event.preventDefault();
    if (!urlInput.trim()) {
      setError('Please enter a website URL to inspect.');
      return;
    }

    setError('');
    setIsScanning(true);

    try {
      const scanResult = await scanUrlApi(urlInput);
      setResult(scanResult);
      onSaveScan(scanResult);
    } catch (err) {
      setError(err.message || 'Unable to analyze the URL right now.');
      setResult(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoadSample = (sampleUrl) => {
    setUrlInput(sampleUrl);
    setError('');
    setResult(null);
  };

  const handleReset = () => {
    setUrlInput('');
    setError('');
    setResult(null);
  };

  return (
    <div className="scanner-layout fade-in">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">URL Scanner</h1>
          <p className="page-subtitle">
            Inspect any web link safely using offline URL pattern checks on our FastAPI
            backend. ScamGuard never opens or visits suspicious links.
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleScan}>
        <label htmlFor="url-input" className="form-label">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Link2 size={17} />
            Website Link to Analyze
          </span>
        </label>

        <div className="url-input-group">
          <div className="url-input-wrapper">
            <Link2 size={17} className="url-input-icon" />
            <input
              id="url-input"
              type="text"
              className="input-text"
              placeholder="https://example.com or http://suspicious-link.xyz/login"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={isScanning}>
            {isScanning ? (
              <>
                <span className="spinner" />
                Scanning...
              </>
            ) : (
              <>
                <ScanSearch size={18} />
                Scan URL
              </>
            )}
          </button>

          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            <RotateCcw size={16} />
            Clear
          </button>
        </div>

        {error && (
          <div className="error-msg" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Sample URLs for instant testing */}
        <div className="samples-row">
          <div className="samples-label">Try a Sample URL</div>
          <div className="sample-chips">
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                className="sample-chip"
                onClick={() => handleLoadSample(sample.url)}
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
