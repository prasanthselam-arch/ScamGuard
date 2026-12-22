// ==========================================================================
// ScamGuard — Heuristic Scam Detection Engine (Frontend Demo)
// --------------------------------------------------------------------------
// Note: This runs 100% locally in the browser using clear rules & pattern
// matching so beginners can easily read and understand every single check.
// Later, you can replace these functions with a real Backend / AI API call!
// ==========================================================================

/**
 * Convert a numeric score (0–100) into a risk category & color key.
 * Matches the FastAPI backend risk levels: "Low", "Medium", "High".
 */
export function getRiskMeta(score) {
  if (score >= 70) {
    return {
      level: 'High',
      label: 'High Risk',
      key: 'danger',
      badgeClass: 'badge-danger',
      color: '#f43f5e',
    };
  }
  if (score >= 35) {
    return {
      level: 'Medium',
      label: 'Medium Risk',
      key: 'warn',
      badgeClass: 'badge-warn',
      color: '#f59e0b',
    };
  }
  return {
    level: 'Low',
    label: 'Low Risk',
    key: 'safe',
    badgeClass: 'badge-safe',
    color: '#10b981',
  };
}

/**
 * Helper to find which keywords from a list appear in the lowercase text.
 */
function findMatches(text, keywords) {
  return keywords.filter((word) => text.includes(word));
}

/**
 * Analyze a text message (SMS, email, WhatsApp, DM) for scam indicators.
 */
export function analyzeMessage(rawMessage) {
  const message = rawMessage.trim();
  const lower = message.toLowerCase();

  let score = 0;
  const flags = [];
  const tips = new Set();

  // Rule 1: Urgency / Fear pressure tactics
  const urgencyWords = [
    'urgent',
    'immediately',
    'act fast',
    'act now',
    'within 24 hours',
    'expires tonight',
    'suspended',
    'permanent block',
    'account blocked',
    'final warning',
    'last chance',
  ];
  const urgencyMatches = findMatches(lower, urgencyWords);
  if (urgencyMatches.length > 0) {
    score += Math.min(28, 14 + urgencyMatches.length * 6);
    flags.push({
      severity: 'high',
      title: 'Urgency & Pressure Tactics',
      description:
        'The message tries to rush you into acting before you have time to verify whether it is real.',
      match: urgencyMatches.slice(0, 4).join(', '),
    });
    tips.add('Pause before acting. Contact the company directly using its official app or helpline.');
  }

  // Rule 2: Sensitive info / OTP / KYC requests
  const sensitiveWords = [
    'otp',
    'pin',
    'cvv',
    'password',
    'kyc',
    'bank account',
    'verify your',
    'login',
    'ssn',
    'credit card',
    'debit card',
    'pan card',
  ];
  const sensitiveMatches = findMatches(lower, sensitiveWords);
  if (sensitiveMatches.length > 0) {
    score += Math.min(30, 14 + sensitiveMatches.length * 7);
    flags.push({
      severity: 'high',
      title: 'Requests Sensitive Credentials or Verification',
      description:
        'Legitimate organizations never ask for OTPs, passwords, PINs, or urgent KYC details over random messages.',
      match: sensitiveMatches.slice(0, 4).join(', '),
    });
    tips.add('Never share your OTP, password, CVV, or bank PIN with anyone.');
  }

  // Rule 3: Prize, lottery, or unrealistic earnings bait
  const rewardWords = [
    'congratulations',
    'won',
    'winner',
    'lottery',
    'lucky draw',
    'reward',
    'claim your prize',
    'free money',
    'earn $',
    'daily income',
    'no experience needed',
    'part-time remote job',
    'limited slot',
  ];
  const rewardMatches = findMatches(lower, rewardWords);
  if (rewardMatches.length > 0) {
    score += Math.min(26, 12 + rewardMatches.length * 6);
    flags.push({
      severity: 'high',
      title: 'Unrealistic Prize or Easy-Money Offer',
      description:
        'Unexpected winnings or unusually high pay for simple tasks are common bait used in scam campaigns.',
      match: rewardMatches.slice(0, 4).join(', '),
    });
    tips.add('Be skeptical of unexpected prizes or easy-money job offers promising fast cash.');
  }

  // Rule 4: Risky payment methods
  const paymentWords = [
    'gift card',
    'crypto',
    'bitcoin',
    'usdt',
    'wire transfer',
    'processing fee',
    'registration fee',
    'pay a small',
    'upi',
  ];
  const paymentMatches = findMatches(lower, paymentWords);
  if (paymentMatches.length > 0) {
    score += Math.min(24, 15 + paymentMatches.length * 5);
    flags.push({
      severity: 'high',
      title: 'Risky or Upfront Payment Request',
      description:
        'Scammers prefer gift cards, crypto, or upfront fees because those payments are hard to reverse.',
      match: paymentMatches.slice(0, 3).join(', '),
    });
    tips.add('Never pay upfront fees, gift cards, or crypto to claim a prize or secure a job.');
  }

  // Rule 5: Off-platform redirection (WhatsApp / Telegram)
  const offPlatformWords = ['telegram', 'whatsapp', 'dm us', 'message us on'];
  const offPlatformMatches = findMatches(lower, offPlatformWords);
  if (offPlatformMatches.length > 0) {
    score += 14;
    flags.push({
      severity: 'medium',
      title: 'Moves Conversation to Private Messaging Apps',
      description:
        'Scammers frequently push victims onto Telegram or WhatsApp to evade platform spam filters.',
      match: offPlatformMatches.join(', '),
    });
    tips.add('Avoid switching conversations with unknown senders to private chat apps.');
  }

  // Rule 6: Embedded links
  const urlMatches = message.match(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi);
  if (urlMatches && urlMatches.length > 0) {
    const firstUrl = urlMatches[0];
    const hasHttp = firstUrl.toLowerCase().startsWith('http://');
    const riskyTld = /\.(xyz|top|click|gq|tk|ml|cf|buzz|zip)(\/|$|\?)/i.test(firstUrl);

    if (hasHttp || riskyTld) {
      score += 22;
      flags.push({
        severity: 'high',
        title: 'Suspicious Embedded Link',
        description: hasHttp
          ? 'The message includes an unencrypted HTTP link, which is commonly seen in phishing attempts.'
          : 'The link uses a domain extension often abused for disposable phishing websites.',
        match: firstUrl,
      });
    } else {
      score += 8;
      flags.push({
        severity: 'low',
        title: 'Contains External Link',
        description:
          'Verify this URL in the ScamGuard URL Scanner before opening it in your browser.',
        match: firstUrl,
      });
    }
    tips.add('Copy suspicious links and check them in the URL Scanner before clicking.');
  }

  // Rule 7: Excessive ALL-CAPS words or exclamation marks
  const capsWords = message.match(/\b[A-Z]{4,}\b/g) || [];
  const exclamations = (message.match(/!/g) || []).length;
  if (capsWords.length >= 2 || exclamations >= 3) {
    score += 8;
    flags.push({
      severity: 'low',
      title: 'Alarmist Tone & Formatting',
      description:
        'Excessive capital letters or exclamation marks are often used to create panic or excitement.',
      match: capsWords.length >= 2 ? capsWords.slice(0, 3).join(', ') : `${exclamations} exclamation marks`,
    });
  }

  // Clamp score between 0 and 100
  const finalScore = Math.max(4, Math.min(100, score));
  const risk = getRiskMeta(finalScore);

  // If no red flags were found, add a reassuring positive note
  if (flags.length === 0) {
    flags.push({
      severity: 'safe',
      title: 'No Major Scam Indicators Found',
      description:
        'This message does not show common urgency, credential phishing, payment, or prize-scam patterns.',
      match: null,
    });
    tips.add('Even when a score is low, always verify unexpected senders before sharing personal info.');
    tips.add('Open official apps or websites directly whenever dealing with money or deliveries.');
  } else {
    tips.add('Block and report the sender if you do not recognize or trust them.');
  }

  const verdict =
    finalScore >= 70
      ? 'Likely Scam / Phishing Message'
      : finalScore >= 35
        ? 'Proceed With Caution — Suspicious Signs'
        : 'Appears Safe (Low Risk)';

  const summary =
    finalScore >= 70
      ? 'Multiple strong scam patterns were detected. Do not click links, reply, share OTPs, or send money.'
      : finalScore >= 35
        ? 'A few warning signs appeared in this message. Independently verify the sender before taking action.'
        : 'No major threat indicators matched our detection rules. Stay vigilant if the sender is unknown.';

  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    type: 'message',
    input: message,
    score: finalScore,
    level: risk.level,
    riskKey: risk.key,
    verdict,
    summary,
    flags,
    tips: Array.from(tips).slice(0, 4),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Analyze a URL for phishing, typosquatting, and structural risk factors.
 */
export function analyzeUrl(rawUrl) {
  let cleaned = rawUrl.trim();
  const displayInput = cleaned;

  // Add https:// temporarily if user omitted the protocol so URL() can parse it
  const hasProtocol = /^https?:\/\//i.test(cleaned);
  let parsed;
  try {
    parsed = new URL(hasProtocol ? cleaned : `https://${cleaned}`);
  } catch {
    return { error: 'Please enter a valid URL (for example: https://example.com).' };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullUrl = `${parsed.protocol}//${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();

  let score = 0;
  const flags = [];
  const tips = new Set();

  // Rule 1: Unencrypted HTTP protocol
  if (hasProtocol && parsed.protocol === 'http:') {
    score += 20;
    flags.push({
      severity: 'medium',
      title: 'Unencrypted HTTP Connection',
      description:
        'This URL uses HTTP instead of HTTPS. Any password or data entered could be intercepted.',
      match: 'http://',
    });
    tips.add('Avoid entering passwords or payment info on HTTP websites.');
  }

  // Rule 2: Raw IP address instead of a domain name
  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  if (isIpAddress) {
    score += 38;
    flags.push({
      severity: 'high',
      title: 'Uses Raw IP Address Instead of Domain',
      description:
        'Legitimate companies almost never ask users to log in via a numeric IP address.',
      match: hostname,
    });
    tips.add('Close links that point directly to numeric IP addresses.');
  }

  // Rule 3: Suspicious top-level domains (TLDs)
  const riskyTlds = ['.xyz', '.top', '.click', '.tk', '.ml', '.cf', '.gq', '.zip', '.buzz', '.support', '.rest'];
  const matchedTld = riskyTlds.find((tld) => hostname.endsWith(tld));
  if (matchedTld) {
    score += 24;
    flags.push({
      severity: 'high',
      title: 'High-Risk Domain Extension',
      description:
        'This domain extension is frequently abused because it is cheap and easy to register anonymously.',
      match: matchedTld,
    });
    tips.add('Verify whether the official brand actually uses this domain extension.');
  }

  // Rule 4: URL Shortener masking destination
  const shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly', 'shorturl.at'];
  const matchedShortener = shorteners.find((s) => hostname === s || hostname.endsWith(`.${s}`));
  if (matchedShortener) {
    score += 32;
    flags.push({
      severity: 'medium',
      title: 'Shortened Link Hides True Destination',
      description:
        'Short URLs conceal the real website you will land on, making them popular for phishing.',
      match: matchedShortener,
    });
    tips.add('Expand shortened links carefully or only click them from trusted senders.');
  }

  // Rule 5: Possible brand impersonation / typosquatting
  const impersonationPatterns = [
    { label: 'PayPal', regex: /(paypal|paypa1|payp4l)/ },
    { label: 'Amazon', regex: /(amazon|amaz0n|arnazon)/ },
    { label: 'Google', regex: /(google|g00gle)/ },
    { label: 'Microsoft', regex: /(microsoft|rnicrosoft|micros0ft)/ },
    { label: 'Apple', regex: /(apple|app1e|icloud)/ },
    { label: 'Bank', regex: /(bank|chase|wellsfargo|hdfc|sbi|icici)/ },
  ];
  const officialDomains = [
    'paypal.com',
    'amazon.com',
    'amazon.in',
    'google.com',
    'microsoft.com',
    'apple.com',
    'icloud.com',
    'chase.com',
    'wellsfargo.com',
    'hdfcbank.com',
    'onlinesbi.sbi',
    'icicibank.com',
  ];
  const isOfficial = officialDomains.some((d) => hostname === d || hostname.endsWith(`.${d}`));

  if (!isOfficial) {
    const fakeBrand = impersonationPatterns.find((p) => p.regex.test(hostname));
    if (fakeBrand) {
      score += 34;
      flags.push({
        severity: 'high',
        title: `Possible ${fakeBrand.label} Impersonation`,
        description:
          'This hostname resembles a trusted brand or uses lookalike digits/letters, but does not match its official domain.',
        match: hostname,
      });
      tips.add(`Type the official ${fakeBrand.label} web address manually in your browser.`);
    }
  }

  // Rule 6: Phishing keywords inside path or subdomain
  const pathKeywords = ['login', 'verify', 'secure', 'update', 'reset-password', 'account', 'kyc', 'confirm', 'free', 'bonus'];
  const matchedPathWords = findMatches(fullUrl, pathKeywords);
  if (matchedPathWords.length >= 2 && !isOfficial) {
    score += 22;
    flags.push({
      severity: 'high',
      title: 'Suspicious Action Keywords in URL',
      description:
        'Multiple account/security words stacked inside a URL are strongly linked to fake login pages.',
      match: matchedPathWords.slice(0, 4).join(', '),
    });
  }

  // Rule 7: Excessive subdomains or hyphens
  const dotCount = (hostname.match(/\./g) || []).length;
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (dotCount >= 3 || hyphenCount >= 2) {
    score += 14;
    flags.push({
      severity: 'medium',
      title: 'Complex Subdomain or Hyphen Pattern',
      description:
        'Scammers stack extra dots and hyphens to make fake addresses look official on small mobile screens.',
      match: hostname,
    });
  }

  // Rule 8: '@' symbol trick in URL
  if (rawUrl.includes('@')) {
    score += 35;
    flags.push({
      severity: 'high',
      title: 'Obfuscation Using "@" Symbol',
      description:
        'Browsers ignore everything before "@", allowing attackers to disguise the actual destination host.',
      match: '@',
    });
  }

  // Rule 9: Excessively long URL
  if (displayInput.length > 90) {
    score += 10;
    flags.push({
      severity: 'low',
      title: 'Unusually Long Web Address',
      description:
        'Long URLs can hide the real domain or include tracking/redirect parameters.',
      match: `${displayInput.length} characters`,
    });
  }

  // Keep score in realistic 0–100 bounds
  const finalScore = isOfficial ? 5 : Math.max(5, Math.min(100, score));
  const risk = getRiskMeta(finalScore);

  if (flags.length === 0 || isOfficial) {
    flags.length = 0;
    flags.push({
      severity: 'safe',
      title: isOfficial ? 'Matches Known Official Domain' : 'No Structural Threat Signals Found',
      description: isOfficial
        ? 'The hostname matches a recognized legitimate domain with safe URL structure.'
        : 'This link uses a clean domain structure with no obvious phishing keywords, IP hosts, or spoofing tricks.',
      match: hostname,
    });
    tips.add('Even trusted sites require care — always double-check the address bar before signing in.');
    tips.add('Keep your browser and antivirus software updated.');
  } else {
    tips.add('Never enter login credentials or card details on a site flagged as suspicious.');
    tips.add('Report phishing links to your browser or email provider.');
  }

  const verdict =
    finalScore >= 70
      ? 'High-Risk Phishing URL Detected'
      : finalScore >= 35
        ? 'Suspicious URL — Do Not Trust Blindly'
        : 'Likely Safe URL (Low Risk)';

  const summary =
    finalScore >= 70
      ? 'This link displays strong indicators of phishing or impersonation. Do not open it or enter any personal data.'
      : finalScore >= 35
        ? 'This link contains elements often used to disguise malicious destinations. Verify its source first.'
        : 'No common phishing patterns were detected in the URL structure. Always stay alert on unfamiliar sites.';

  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    type: 'url',
    input: displayInput,
    score: finalScore,
    level: risk.level,
    riskKey: risk.key,
    verdict,
    summary,
    flags,
    tips: Array.from(tips).slice(0, 4),
    timestamp: new Date().toISOString(),
  };
}

