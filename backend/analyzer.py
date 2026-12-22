"""
ScamGuard Backend — Safe Heuristic Scam & URL Pattern Analyzer
--------------------------------------------------------------
IMPORTANT SAFETY NOTE:
This analyzer inspects text and URLs using OFFLINE pattern matching only.
It NEVER visits, pings, or downloads content from suspicious URLs.

Risk Level Scale:
- 0  to 34  -> "Low"
- 35 to 69  -> "Medium"
- 70 to 100 -> "High"
"""

import ipaddress
import re
from typing import Dict, List, Tuple
from urllib.parse import urlparse


def get_risk_level(score: int) -> str:
    """Convert a numeric score (0–100) into Low, Medium, or High."""
    if score >= 70:
        return "High"
    if score >= 35:
        return "Medium"
    return "Low"


def _find_keyword_matches(text: str, keywords: List[str]) -> List[str]:
    """Return every keyword from the list found inside lowercase text."""
    return [word for word in keywords if word in text]


def _clamp_score(score: int, minimum: int = 0, maximum: int = 100) -> int:
    """Keep the final score strictly between 0 and 100."""
    return max(minimum, min(maximum, score))


def analyze_message(raw_message: str) -> Dict:
    """
    Analyze a suspicious SMS, WhatsApp text, DM, or email body.
    Returns score (0–100), risk_level (Low/Medium/High), verdict, summary,
    reasons (list of explanations), and safety tips.
    """
    message = raw_message.strip()
    lower = message.lower()

    score = 0
    reasons: List[Dict] = []
    tips: List[str] = []

    def add_tip(tip: str) -> None:
        if tip not in tips:
            tips.append(tip)

    # 1. Urgency & panic pressure tactics
    urgency_words = [
        "urgent",
        "immediately",
        "act fast",
        "act now",
        "within 24 hours",
        "expires tonight",
        "suspended",
        "permanent block",
        "account blocked",
        "final warning",
        "last chance",
        "verify now",
    ]
    urgency_hits = _find_keyword_matches(lower, urgency_words)
    if urgency_hits:
        score += min(28, 14 + len(urgency_hits) * 6)
        reasons.append(
            {
                "severity": "high",
                "title": "Urgency & Pressure Tactics",
                "description": (
                    "The message pressures you to act quickly so you do not have "
                    "time to verify whether it is legitimate."
                ),
                "match": ", ".join(urgency_hits[:4]),
            }
        )
        add_tip(
            "Pause before acting. Contact the organization directly using its official app or helpline."
        )

    # 2. Requests for OTP, KYC, passwords, or banking details
    sensitive_words = [
        "otp",
        "pin",
        "cvv",
        "password",
        "kyc",
        "bank account",
        "verify your",
        "login",
        "ssn",
        "credit card",
        "debit card",
        "pan card",
        "aadhaar",
    ]
    sensitive_hits = _find_keyword_matches(lower, sensitive_words)
    if sensitive_hits:
        score += min(30, 14 + len(sensitive_hits) * 7)
        reasons.append(
            {
                "severity": "high",
                "title": "Requests Sensitive Information or Verification",
                "description": (
                    "Genuine banks, delivery companies, and government agencies never "
                    "ask for OTPs, passwords, PINs, or urgent KYC details over random messages."
                ),
                "match": ", ".join(sensitive_hits[:4]),
            }
        )
        add_tip("Never share your OTP, password, CVV, or bank PIN with anyone.")

    # 3. Unrealistic lottery, prize, or easy-money job offers
    reward_words = [
        "congratulations",
        "won",
        "winner",
        "lottery",
        "lucky draw",
        "reward",
        "claim your prize",
        "free money",
        "earn $",
        "earn rs",
        "daily income",
        "no experience needed",
        "part-time remote job",
        "limited slot",
    ]
    reward_hits = _find_keyword_matches(lower, reward_words)
    if reward_hits:
        score += min(26, 12 + len(reward_hits) * 6)
        reasons.append(
            {
                "severity": "high",
                "title": "Unrealistic Prize or Easy-Money Offer",
                "description": (
                    "Unexpected prizes or high daily pay for simple tasks are common "
                    "bait used to steal money or personal data."
                ),
                "match": ", ".join(reward_hits[:4]),
            }
        )
        add_tip("Be skeptical of unexpected lottery wins or jobs promising fast cash.")

    # 4. Risky or irreversible payment requests
    payment_words = [
        "gift card",
        "crypto",
        "bitcoin",
        "usdt",
        "wire transfer",
        "processing fee",
        "registration fee",
        "pay a small",
        "upi",
    ]
    payment_hits = _find_keyword_matches(lower, payment_words)
    if payment_hits:
        score += min(24, 15 + len(payment_hits) * 5)
        reasons.append(
            {
                "severity": "high",
                "title": "Risky or Upfront Payment Request",
                "description": (
                    "Scammers prefer gift cards, crypto, or upfront fees because "
                    "those payments are very difficult to reverse."
                ),
                "match": ", ".join(payment_hits[:3]),
            }
        )
        add_tip("Never pay upfront fees, gift cards, or crypto to claim a prize or start a job.")

    # 5. Moving conversation to private messaging apps
    off_platform_words = ["telegram", "whatsapp", "dm us", "message us on"]
    off_platform_hits = _find_keyword_matches(lower, off_platform_words)
    if off_platform_hits:
        score += 14
        reasons.append(
            {
                "severity": "medium",
                "title": "Redirects to Private Messaging Apps",
                "description": (
                    "Scammers often shift conversations onto Telegram or WhatsApp "
                    "to avoid spam filters and platform moderation."
                ),
                "match": ", ".join(off_platform_hits),
            }
        )
        add_tip("Avoid moving conversations with unknown senders to private chat apps.")

    # 6. Embedded links inside the message
    url_matches = re.findall(r"(https?://[^\s]+|www\.[^\s]+)", message, flags=re.IGNORECASE)
    if url_matches:
        first_url = url_matches[0].rstrip(".,;)")
        is_http = first_url.lower().startswith("http://")
        has_risky_tld = bool(
            re.search(r"\.(xyz|top|click|gq|tk|ml|cf|buzz|zip)(/|$|\?)", first_url, re.IGNORECASE)
        )

        if is_http or has_risky_tld:
            score += 22
            reasons.append(
                {
                    "severity": "high",
                    "title": "Suspicious Embedded Link",
                    "description": (
                        "The message includes an unencrypted HTTP link, which is common in phishing."
                        if is_http
                        else "The link uses a domain extension often abused for temporary phishing sites."
                    ),
                    "match": first_url,
                }
            )
        else:
            score += 8
            reasons.append(
                {
                    "severity": "low",
                    "title": "Contains External Link",
                    "description": (
                        "Scan this link using the URL Scanner before clicking it in your browser."
                    ),
                    "match": first_url,
                }
            )
        add_tip("Copy embedded links into the ScamGuard URL Scanner before opening them.")

    # 7. Excessive ALL-CAPS or exclamation marks
    caps_words = re.findall(r"\b[A-Z]{4,}\b", message)
    exclamations = message.count("!")
    if len(caps_words) >= 2 or exclamations >= 3:
        score += 8
        reasons.append(
            {
                "severity": "low",
                "title": "Alarmist Tone & Formatting",
                "description": (
                    "Too many capital letters or exclamation marks are often used to "
                    "create panic or excitement."
                ),
                "match": (
                    ", ".join(caps_words[:3])
                    if len(caps_words) >= 2
                    else f"{exclamations} exclamation marks"
                ),
            }
        )

    final_score = _clamp_score(score, minimum=4, maximum=100)
    risk_level = get_risk_level(final_score)

    if not reasons:
        reasons.append(
            {
                "severity": "safe",
                "title": "No Major Scam Indicators Found",
                "description": (
                    "This message does not match common urgency, OTP/KYC phishing, "
                    "prize scam, or risky payment patterns."
                ),
                "match": None,
            }
        )
        add_tip("Even with a low score, always verify unexpected senders before sharing personal info.")
        add_tip("Open official apps or websites directly whenever dealing with money or deliveries.")
    else:
        add_tip("Block and report the sender if you do not recognize or trust them.")

    if risk_level == "High":
        verdict = "Likely Scam / Phishing Message"
        summary = (
            "Multiple strong scam patterns were detected. Do not click links, reply, "
            "share OTPs, or send money."
        )
    elif risk_level == "Medium":
        verdict = "Proceed With Caution — Suspicious Signs"
        summary = (
            "Some warning signs appeared in this message. Independently verify the "
            "sender before taking any action."
        )
    else:
        verdict = "Appears Safe (Low Risk)"
        summary = (
            "No major threat indicators matched our detection rules. Stay cautious "
            "if the message came from an unknown contact."
        )

    return {
        "type": "message",
        "input": message,
        "score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "summary": summary,
        "reasons": reasons,
        "tips": tips[:4],
    }


def _validate_and_parse_url(raw_url: str) -> Tuple[str, str, bool]:
    """
    Safely parse a URL string WITHOUT making any network requests.
    Returns (display_input, normalized_url, has_explicit_protocol).
    Raises ValueError for malformed URLs.
    """
    cleaned = raw_url.strip()

    # Disallow spaces and control characters inside URLs
    if any(ch.isspace() for ch in cleaned):
        raise ValueError("URLs cannot contain spaces. Please enter a valid web address.")

    # Reject dangerous non-web schemes like javascript: or data:
    lower_cleaned = cleaned.lower()
    if lower_cleaned.startswith(("javascript:", "data:", "file:", "vbscript:")):
        raise ValueError("Unsupported URL scheme. Only http:// and https:// links are allowed.")

    has_protocol = lower_cleaned.startswith(("http://", "https://"))
    candidate = cleaned if has_protocol else f"https://{cleaned}"

    parsed = urlparse(candidate)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Please enter a valid URL (for example: https://example.com).")

    # Require a valid IP address or domain with a dot (unless it is localhost)
    hostname = parsed.hostname.lower()
    is_numeric_host = bool(re.fullmatch(r"[\d.]+", hostname))
    if is_numeric_host:
        try:
            ipaddress.ip_address(hostname)
        except ValueError as exc:
            raise ValueError(
                f"Invalid IP address '{hostname}'. Each number must be between 0 and 255."
            ) from exc
    elif hostname != "localhost" and "." not in hostname:
        raise ValueError(
            "Invalid domain name. Include a domain extension such as .com, .org, or .in."
        )

    # Validate port if provided
    try:
        _ = parsed.port
    except ValueError as exc:
        raise ValueError("The URL contains an invalid port number.") from exc

    return cleaned, candidate, has_protocol


def analyze_url(raw_url: str) -> Dict:
    """
    Analyze a URL strictly using safe offline pattern checks.
    Raises ValueError if the input is not a valid URL.
    """
    display_input, normalized_url, has_protocol = _validate_and_parse_url(raw_url)
    parsed = urlparse(normalized_url)

    hostname = (parsed.hostname or "").lower()
    full_url = f"{parsed.scheme}://{hostname}{parsed.path}?{parsed.query}".lower()

    score = 0
    reasons: List[Dict] = []
    tips: List[str] = []

    def add_tip(tip: str) -> None:
        if tip not in tips:
            tips.append(tip)

    # 1. Unencrypted HTTP protocol
    if has_protocol and parsed.scheme == "http":
        score += 20
        reasons.append(
            {
                "severity": "medium",
                "title": "Unencrypted HTTP Connection",
                "description": (
                    "This link uses HTTP instead of HTTPS. Data entered on HTTP sites "
                    "is not encrypted and can be intercepted."
                ),
                "match": "http://",
            }
        )
        add_tip("Never enter passwords or payment details on unencrypted HTTP websites.")

    # 2. Raw IP address (IPv4 or IPv6) used instead of a domain name
    try:
        ipaddress.ip_address(hostname)
        is_ip_host = True
    except ValueError:
        is_ip_host = False
    if is_ip_host:
        score += 38
        reasons.append(
            {
                "severity": "high",
                "title": "Uses Raw IP Address Instead of a Domain",
                "description": (
                    "Legitimate banks and services almost never ask users to sign in "
                    "using a raw numeric IP address."
                ),
                "match": hostname,
            }
        )
        add_tip("Avoid opening login or payment links that use numeric IP addresses.")

    # 3. High-risk disposable top-level domains (TLDs)
    risky_tlds = [
        ".xyz",
        ".top",
        ".click",
        ".tk",
        ".ml",
        ".cf",
        ".gq",
        ".zip",
        ".buzz",
        ".support",
        ".rest",
    ]
    matched_tld = next((tld for tld in risky_tlds if hostname.endswith(tld)), None)
    if matched_tld:
        score += 24
        reasons.append(
            {
                "severity": "high",
                "title": "High-Risk Domain Extension",
                "description": (
                    "This domain extension is frequently abused because it is cheap "
                    "and easy to register for temporary phishing pages."
                ),
                "match": matched_tld,
            }
        )
        add_tip("Verify whether the real brand actually uses this domain extension.")

    # 4. Shortened links hiding destination
    shorteners = ["bit.ly", "tinyurl.com", "t.co", "rb.gy", "is.gd", "cutt.ly", "shorturl.at"]
    matched_shortener = next(
        (s for s in shorteners if hostname == s or hostname.endswith(f".{s}")), None
    )
    if matched_shortener:
        score += 35
        reasons.append(
            {
                "severity": "medium",
                "title": "Shortened URL Hides True Destination",
                "description": (
                    "URL shorteners disguise the real website address, which makes "
                    "them popular in phishing campaigns."
                ),
                "match": matched_shortener,
            }
        )
        add_tip("Be careful with shortened links received from unknown senders.")

    # 5. Possible brand impersonation / typosquatting
    official_domains = [
        "paypal.com",
        "amazon.com",
        "amazon.in",
        "google.com",
        "microsoft.com",
        "apple.com",
        "icloud.com",
        "chase.com",
        "wellsfargo.com",
        "hdfcbank.com",
        "onlinesbi.sbi",
        "icicibank.com",
        "github.com",
    ]
    is_official = any(
        hostname == domain or hostname.endswith(f".{domain}") for domain in official_domains
    )

    impersonation_checks = [
        ("PayPal", r"(paypal|paypa1|payp4l)"),
        ("Amazon", r"(amazon|amaz0n|arnazon)"),
        ("Google", r"(google|g00gle)"),
        ("Microsoft", r"(microsoft|rnicrosoft|micros0ft)"),
        ("Apple", r"(apple|app1e|icloud)"),
        ("Bank", r"(bank|chase|wellsfargo|hdfc|sbi|icici)"),
    ]
    if not is_official:
        for brand_name, pattern in impersonation_checks:
            if re.search(pattern, hostname):
                score += 34
                reasons.append(
                    {
                        "severity": "high",
                        "title": f"Possible {brand_name} Impersonation",
                        "description": (
                            "The domain resembles a trusted brand or uses lookalike characters, "
                            "but it does not match the official website domain."
                        ),
                        "match": hostname,
                    }
                )
                add_tip(f"Type the official {brand_name} website address directly into your browser.")
                break

    # 6. Phishing action keywords stacked inside URL
    path_keywords = [
        "login",
        "verify",
        "secure",
        "update",
        "reset-password",
        "account",
        "kyc",
        "confirm",
        "free",
        "bonus",
    ]
    path_hits = _find_keyword_matches(full_url, path_keywords)
    if len(path_hits) >= 2 and not is_official:
        score += 22
        reasons.append(
            {
                "severity": "high",
                "title": "Suspicious Action Keywords in URL",
                "description": (
                    "Stacking multiple account or security words in a single link is a "
                    "strong signal of fake login or phishing pages."
                ),
                "match": ", ".join(path_hits[:4]),
            }
        )

    # 7. Excessive subdomains or hyphens
    dot_count = hostname.count(".")
    hyphen_count = hostname.count("-")
    if not is_official and (dot_count >= 3 or hyphen_count >= 2):
        score += 14
        reasons.append(
            {
                "severity": "medium",
                "title": "Complex Subdomain or Hyphen Pattern",
                "description": (
                    "Scammers add extra dots and hyphens to make fake addresses look "
                    "trustworthy on small phone screens."
                ),
                "match": hostname,
            }
        )

    # 8. '@' symbol trick used to disguise the real host
    if "@" in display_input:
        score += 46
        reasons.append(
            {
                "severity": "high",
                "title": "Obfuscation Using '@' Symbol",
                "description": (
                    "Browsers ignore text before '@', allowing attackers to hide the "
                    "real destination website behind a trusted-looking name."
                ),
                "match": f"Real destination host: {hostname}",
            }
        )
        add_tip("Never trust links that contain '@' before the domain name.")

    # 9. Excessively long URL
    if len(display_input) > 90:
        score += 10
        reasons.append(
            {
                "severity": "low",
                "title": "Unusually Long Web Address",
                "description": (
                    "Very long URLs can hide the true domain name or contain redirect parameters."
                ),
                "match": f"{len(display_input)} characters",
            }
        )

    # 10. Encoded characters (%xx) often used to obfuscate paths
    encoded_hits = re.findall(r"%[0-9a-fA-F]{2}", display_input)
    if len(encoded_hits) >= 3:
        score += 12
        reasons.append(
            {
                "severity": "low",
                "title": "Heavy URL Encoding Detected",
                "description": (
                    "Multiple percent-encoded characters can be used to obscure the true path or query."
                ),
                "match": " ".join(encoded_hits[:4]),
            }
        )

    # 11. Non-standard port (anything other than 80 or 443)
    if parsed.port and parsed.port not in (80, 443):
        score += 18
        reasons.append(
            {
                "severity": "medium",
                "title": "Uses Unusual Network Port",
                "description": (
                    "Most legitimate public websites run on standard ports 80 or 443."
                ),
                "match": f"Port {parsed.port}",
            }
        )

    # Only force a safe score of 5 on an official domain when NO protocol,
    # port, or '@' obfuscation warnings were triggered.
    if is_official and not reasons:
        final_score = 5
    else:
        final_score = _clamp_score(score, minimum=5, maximum=100)
    risk_level = get_risk_level(final_score)

    if not reasons:
        reasons = [
            {
                "severity": "safe",
                "title": (
                    "Matches Known Official Domain"
                    if is_official
                    else "No Suspicious URL Patterns Found"
                ),
                "description": (
                    "The hostname matches a recognized legitimate domain with clean structure."
                    if is_official
                    else "No risky TLDs, raw IP hosts, shorteners, or spoofing patterns were detected."
                ),
                "match": hostname,
            }
        ]
        add_tip("Even on trusted domains, always check the address bar before signing in.")
        add_tip("Keep your browser and security updates installed.")
    else:
        add_tip("Do not enter passwords, OTPs, or card details on flagged websites.")
        add_tip("Report suspected phishing links to your browser or email provider.")

    if risk_level == "High":
        verdict = "High-Risk Phishing URL Detected"
        summary = (
            "This link displays strong indicators of phishing or impersonation. "
            "Do not open it or enter any personal information."
        )
    elif risk_level == "Medium":
        verdict = "Suspicious URL — Verify Before Visiting"
        summary = (
            "This link contains patterns often used to hide malicious destinations. "
            "Confirm its source before clicking."
        )
    else:
        verdict = "Likely Safe URL (Low Risk)"
        summary = (
            "No common phishing patterns matched our safe URL checks. Always stay alert "
            "when visiting unfamiliar sites."
        )

    return {
        "type": "url",
        "input": display_input,
        "score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "summary": summary,
        "reasons": reasons,
        "tips": tips[:4],
    }

