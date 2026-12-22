"""
ScamGuard Backend — SQLite Database Helpers
-------------------------------------------
Python includes SQLite built right in (`sqlite3`), so no external database
server is needed. Every scan is saved inside `backend/scamguard.db`.
"""

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional

from analyzer import analyze_message, analyze_url

DB_PATH = Path(__file__).resolve().parent / "scamguard.db"


def get_connection() -> sqlite3.Connection:
    """Open a connection to the SQLite database with dict-like rows."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _row_to_dict(row: sqlite3.Row) -> Dict:
    """Convert a SQLite row into the structured JSON format expected by React."""
    tips = json.loads(row["tips_json"])
    score = row["score"]
    row_keys = row.keys()
    return {
        "id": row["id"],
        "type": row["scan_type"],
        "channel": row["channel"] if "channel" in row_keys else None,
        "input": row["input_text"],
        "score": score,
        "risk_score": score,
        "risk_level": row["risk_level"],
        "verdict": row["verdict"],
        "summary": row["summary"],
        "reasons": json.loads(row["reasons_json"]),
        "tips": tips,
        "safety_tips": tips,
        "analysis_engine": (
            row["analysis_engine"] if "analysis_engine" in row_keys and row["analysis_engine"] else "rule_based"
        ),
        "model": row["model"] if "model" in row_keys else None,
        "ai_note": row["ai_note"] if "ai_note" in row_keys else None,
        "timestamp": row["created_at"],
    }


def _ensure_extra_columns(conn: sqlite3.Connection) -> None:
    """
    Safely add new Gemini metadata columns to an existing `scans` table
    so earlier databases continue working without losing saved history.
    """
    existing_columns = {
        row["name"] for row in conn.execute("PRAGMA table_info(scans)").fetchall()
    }
    migrations = {
        "channel": "TEXT",
        "analysis_engine": "TEXT DEFAULT 'rule_based'",
        "model": "TEXT",
        "ai_note": "TEXT",
    }
    for col_name, col_type in migrations.items():
        if col_name not in existing_columns:
            conn.execute(f"ALTER TABLE scans ADD COLUMN {col_name} {col_type}")


def init_db() -> None:
    """
    Create the `scans` table if it does not exist yet (and migrate older tables).
    When the database file is created for the very first time, seed a few
    example scans so the Dashboard and Scan History look helpful right away.
    """
    is_brand_new = not DB_PATH.exists()

    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_type TEXT NOT NULL CHECK(scan_type IN ('message', 'url')),
                channel TEXT,
                input_text TEXT NOT NULL,
                score INTEGER NOT NULL CHECK(score >= 0 AND score <= 100),
                risk_level TEXT NOT NULL CHECK(risk_level IN ('Low', 'Medium', 'High')),
                verdict TEXT NOT NULL,
                summary TEXT NOT NULL,
                reasons_json TEXT NOT NULL,
                tips_json TEXT NOT NULL,
                analysis_engine TEXT DEFAULT 'rule_based',
                model TEXT,
                ai_note TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        _ensure_extra_columns(conn)
        conn.commit()

    if is_brand_new:
        _seed_starter_scans()


def _seed_starter_scans() -> None:
    """Insert 4 realistic sample scans on first-ever startup."""
    starter_items = [
        analyze_message(
            "Hi! Your package from BookStore will arrive tomorrow between 2 PM and 5 PM. "
            "Track it anytime inside your official account order page."
        ),
        analyze_url("https://github.com/explore"),
        analyze_url("https://bit.ly/free-student-bonus-2026"),
        analyze_message(
            "URGENT: Your bank account will be suspended within 24 hours! Verify your KYC "
            "immediately and share your OTP at http://secure-bank-kyc-update.xyz/login"
        ),
    ]
    for item in starter_items:
        save_scan(item)


def save_scan(scan_data: Dict) -> Dict:
    """Insert a scan report into SQLite and return the saved record with ID."""
    timestamp = datetime.now(timezone.utc).isoformat()
    score = scan_data.get("risk_score", scan_data.get("score", 0))
    tips = scan_data.get("safety_tips", scan_data.get("tips", []))

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO scans (
                scan_type,
                channel,
                input_text,
                score,
                risk_level,
                verdict,
                summary,
                reasons_json,
                tips_json,
                analysis_engine,
                model,
                ai_note,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scan_data["type"],
                scan_data.get("channel"),
                scan_data["input"],
                score,
                scan_data["risk_level"],
                scan_data["verdict"],
                scan_data["summary"],
                json.dumps(scan_data["reasons"]),
                json.dumps(tips),
                scan_data.get("analysis_engine", "rule_based"),
                scan_data.get("model"),
                scan_data.get("ai_note"),
                timestamp,
            ),
        )
        new_id = cursor.lastrowid
        conn.commit()

        row = conn.execute("SELECT * FROM scans WHERE id = ?", (new_id,)).fetchone()
        return _row_to_dict(row)


def list_scans(
    scan_type: Optional[str] = None,
    risk_level: Optional[str] = None,
    search: Optional[str] = None,
) -> List[Dict]:
    """Fetch scan history from SQLite, newest first, with optional filters."""
    query = "SELECT * FROM scans WHERE 1=1"
    params: List[str] = []

    if scan_type in ("message", "url"):
        query += " AND scan_type = ?"
        params.append(scan_type)

    if risk_level in ("Low", "Medium", "High"):
        query += " AND risk_level = ?"
        params.append(risk_level)

    if search and search.strip():
        query += " AND LOWER(input_text) LIKE ?"
        params.append(f"%{search.strip().lower()}%")

    query += " ORDER BY id DESC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [_row_to_dict(row) for row in rows]


def get_scan_by_id(scan_id: int) -> Optional[Dict]:
    """Fetch one scan record by ID, or None if not found."""
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM scans WHERE id = ?", (scan_id,)).fetchone()
        return _row_to_dict(row) if row else None


def delete_scan_by_id(scan_id: int) -> bool:
    """Delete one scan record. Returns True if a row was deleted."""
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM scans WHERE id = ?", (scan_id,))
        conn.commit()
        return cursor.rowcount > 0


def clear_all_scans() -> int:
    """Delete every row in the scans table and return the count removed."""
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM scans")
        conn.commit()
        return cursor.rowcount


def get_stats() -> Dict:
    """Calculate dashboard summary metrics directly from SQLite."""
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN risk_level = 'High' THEN 1 ELSE 0 END) AS high_risk,
                SUM(CASE WHEN risk_level = 'Medium' THEN 1 ELSE 0 END) AS medium_risk,
                SUM(CASE WHEN risk_level = 'Low' THEN 1 ELSE 0 END) AS low_risk,
                AVG(score) AS avg_score
            FROM scans
            """
        ).fetchone()

    total = row["total"] or 0
    return {
        "total_scans": total,
        "high_risk": row["high_risk"] or 0,
        "medium_risk": row["medium_risk"] or 0,
        "low_risk": row["low_risk"] or 0,
        "average_score": round(row["avg_score"]) if row["avg_score"] is not None else 0,
    }
