import React, { useEffect, useState } from 'react';
import { getRiskMeta } from '../utils/scamAnalyzer';

/**
 * Animated circular SVG Risk Score Gauge (0 to 100).
 */
export default function RiskGauge({ score }) {
  const [displayScore, setDisplayScore] = useState(0);
  const risk = getRiskMeta(score);

  // Circle geometry
  const radius = 84;
  const circumference = 2 * Math.PI * radius;

  // Smoothly animate score fill when the result loads
  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayScore(score);
    }, 60);
    return () => clearTimeout(timer);
  }, [score]);

  const progressOffset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="gauge-panel">
      <div className="gauge-wrapper" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <svg className="gauge-svg" viewBox="0 0 200 200">
          <circle className="gauge-track" cx="100" cy="100" r={radius} />
          <circle
            className="gauge-progress"
            cx="100"
            cy="100"
            r={radius}
            stroke={risk.color}
            strokeDasharray={circumference}
            strokeDashoffset={progressOffset}
          />
        </svg>
        <div className="gauge-center">
          <span className="gauge-number" style={{ color: risk.color }}>
            {score}
          </span>
          <span className="gauge-max">out of 100</span>
        </div>
      </div>

      <span className={`badge ${risk.badgeClass}`}>{risk.label}</span>

      <div className="gauge-scale">
        <span>0–34 Low</span>
        <span>35–69 Medium</span>
        <span>70–100 High</span>
      </div>
    </div>
  );
}

