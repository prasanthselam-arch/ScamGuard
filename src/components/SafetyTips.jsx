import React, { useState } from 'react';
import {
  Globe,
  KeyRound,
  Gift,
  Clock,
  ShieldCheck,
  Link2,
  CreditCard,
  Lock,
  Briefcase,
  AlertOctagon,
} from 'lucide-react';
import { SAFETY_TIPS, TIP_CATEGORIES } from '../data/sampleData';

const ICON_MAP = {
  globe: Globe,
  key: KeyRound,
  gift: Gift,
  clock: Clock,
  shield: ShieldCheck,
  link: Link2,
  credit: CreditCard,
  lock: Lock,
  briefcase: Briefcase,
};

export default function SafetyTips() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleTips =
    selectedCategory === 'All'
      ? SAFETY_TIPS
      : SAFETY_TIPS.filter((tip) => tip.category === selectedCategory);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Safety Tips</h1>
          <p className="page-subtitle">
            Learn the most common tricks scammers use and how to protect your personal data,
            bank accounts, and online identity.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="tips-filter-bar" role="tablist" aria-label="Filter safety tips">
        {TIP_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={selectedCategory === category}
            className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Tips Cards Grid */}
      <section className="tips-grid">
        {visibleTips.map((tip) => {
          const Icon = ICON_MAP[tip.icon] || ShieldCheck;
          return (
            <article key={tip.id} className="card card-hover tip-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="tip-icon-box">
                  <Icon size={21} />
                </div>
                <span className="badge badge-info">{tip.category}</span>
              </div>
              <h3>{tip.title}</h3>
              <p>{tip.description}</p>
              <div className="tip-example">
                <strong>Tip:</strong> {tip.example}
              </div>
            </article>
          );
        })}
      </section>

      {/* Emergency Guidance */}
      <div className="emergency-banner">
        <AlertOctagon size={28} color="#fb7185" style={{ flexShrink: 0 }} />
        <div>
          <h3>Already clicked a scam link or shared an OTP?</h3>
          <p>
            Immediately call your bank to freeze affected cards, change your passwords from a
            clean device, enable Two-Factor Authentication, and report the incident to your
            national cybercrime helpline (for example, <strong>1930</strong> in India at
            cybercrime.gov.in).
          </p>
        </div>
      </div>
    </div>
  );
}

