// ==========================================================================
// ScamGuard — Sample Inputs & Safety Tips Data
// ==========================================================================

export const SAMPLE_MESSAGES = [
  {
    label: 'Bank KYC Scam',
    type: 'danger',
    text: 'URGENT: Your bank account will be suspended within 24 hours! Verify your KYC immediately and share your OTP at http://secure-bank-kyc-update.xyz/login to avoid permanent block.',
  },
  {
    label: 'Fake Lottery / Prize',
    type: 'danger',
    text: 'Congratulations! You have won $50,000 in our Lucky Draw reward. Pay a small processing fee using gift card or crypto to claim your prize now. Act fast — expires tonight!',
  },
  {
    label: 'Work-From-Home Offer',
    type: 'warn',
    text: 'Part-time remote job! Earn $300 daily liking videos on Telegram. No experience needed. Message us on WhatsApp now to reserve your limited slot.',
  },
  {
    label: 'Normal Delivery Alert',
    type: 'safe',
    text: 'Hi! Your package from BookStore will arrive tomorrow between 2 PM and 5 PM. You can track it anytime inside your official account order page.',
  },
];

export const SAMPLE_URLS = [
  {
    label: 'Phishing Lookalike',
    type: 'danger',
    url: 'http://paypa1-account-verify.login-update.xyz/secure?user=confirm',
  },
  {
    label: 'IP Address Link',
    type: 'danger',
    url: 'http://192.168.45.12/bank/reset-password.php',
  },
  {
    label: 'URL Shortener',
    type: 'warn',
    url: 'https://bit.ly/free-student-bonus-2026',
  },
  {
    label: 'Safe Official Site',
    type: 'safe',
    url: 'https://github.com/explore',
  },
];

export const TIP_CATEGORIES = [
  'All',
  'Phishing Links',
  'OTP & Banking',
  'Job & Prize Scams',
  'Account Safety',
];

export const SAFETY_TIPS = [
  {
    id: 1,
    category: 'Phishing Links',
    title: 'Inspect the Real Domain Name',
    description:
      'Scammers place trusted brand names before hyphens or inside subdomains. Always read the root domain right before ".com", ".org", or ".in".',
    example: 'Fake: paypal-secure.login-help.xyz vs Real: paypal.com',
    icon: 'globe',
  },
  {
    id: 2,
    category: 'OTP & Banking',
    title: 'Never Share OTPs or PINs',
    description:
      'No genuine bank, government office, or delivery agent will ever call, text, or email asking for your One-Time Password, ATM PIN, or CVV.',
    example: 'If someone asks for an OTP to "cancel a payment", hang up immediately.',
    icon: 'key',
  },
  {
    id: 3,
    category: 'Job & Prize Scams',
    title: 'Be Skeptical of "Too Good" Offers',
    description:
      'High daily pay for simple tasks, guaranteed internship letters, or unexpected lottery prizes are classic bait used to steal upfront "registration fees".',
    example: 'Real employers never ask you to pay fees or deposit funds to start working.',
    icon: 'gift',
  },
  {
    id: 4,
    category: 'Phishing Links',
    title: 'Watch Out for Artificial Urgency',
    description:
      'Phrases like "Account blocked in 2 hours!" or "Final warning!" are designed to trigger panic so you click without thinking carefully.',
    example: 'Pause for 60 seconds and open the official app directly instead of tapping the link.',
    icon: 'clock',
  },
  {
    id: 5,
    category: 'Account Safety',
    title: 'Enable Two-Factor Authentication (2FA)',
    description:
      'Turn on app-based 2FA (like Google Authenticator or Authy) for email, banking, and social accounts so a stolen password alone is useless.',
    example: 'Use a unique strong password for every account using a password manager.',
    icon: 'shield',
  },
  {
    id: 6,
    category: 'Phishing Links',
    title: 'Avoid Blindly Clicking Shortened Links',
    description:
      'Short links like bit.ly or tinyurl hide where a button actually takes you. Be extra cautious when they arrive from unknown SMS or WhatsApp numbers.',
    example: 'Scan suspicious links with ScamGuard before visiting them in a browser.',
    icon: 'link',
  },
  {
    id: 7,
    category: 'OTP & Banking',
    title: 'Verify Before Sending Money',
    description:
      'Never transfer money via UPI, crypto, or gift cards to unlock a refund, prize, or job. Scammers prefer irreversible payment methods.',
    example: 'Always double-check requests from friends asking for urgent cash via a phone call.',
    icon: 'credit',
  },
  {
    id: 8,
    category: 'Account Safety',
    title: 'Look for HTTPS — But Don’t Rely On It Alone',
    description:
      'HTTP sites send data unencrypted and should never receive passwords. However, modern scam sites also use HTTPS padlocks, so always verify the domain.',
    example: 'HTTPS encrypts the connection — it does not prove the website is trustworthy.',
    icon: 'lock',
  },
  {
    id: 9,
    category: 'Job & Prize Scams',
    title: 'Check Official Company Contacts',
    description:
      'Recruiters from real organizations email from official company domains, not random Gmail, Yahoo, or Telegram handles promising instant hiring.',
    example: 'Verify job postings directly on the company’s official careers page.',
    icon: 'briefcase',
  },
];

