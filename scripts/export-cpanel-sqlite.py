import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("prisma/cpanel-dev.db")
OUT_PATH = Path("prisma/cpanel-export.json")

TABLES = [
    "Service",
    "Testimonial",
    "Client",
    "LandingHero",
    "SiteMetric",
    "MarqueeTicker",
    "ConnectionLayer",
    "SolutionOverview",
    "SolutionPage",
    "SolutionBenefit",
    "SolutionFilter",
    "SolutionProduct",
    "SolutionProductGallery",
    "SolutionProductFeature",
    "SolutionProductLocation",
    "SolutionProductCaseStudy",
    "FaqCategory",
    "FaqItem",
    "LandingMilestone",
    "LandingQuizQuestion",
    "LandingQuizOption",
    "LandingContactCta",
    "LandingSectionHeader",
]

BOOL_COLS = {
    "published",
    "isActive",
    "showOnLanding",
    "formatComma",
    "isEndpoint",
    "ledScanlines",
}

DATE_COLS = {"createdAt", "updatedAt"}


def normalize_value(col: str, val):
    if val is None:
        return None
    if col in BOOL_COLS:
        return bool(val)
    if col in DATE_COLS:
        if isinstance(val, (int, float)):
            # Prisma SQLite stores DateTime as epoch milliseconds
            return datetime.fromtimestamp(val / 1000.0, tz=timezone.utc).isoformat()
        if isinstance(val, str):
            return val
    return val


def main():
    if not DB_PATH.exists():
        print(f"File tidak ditemukan: {DB_PATH}", file=sys.stderr)
        sys.exit(1)

    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    existing_tables = {
        row[0]
        for row in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
    }

    dump = {}
    total = 0
    for table in TABLES:
        if table not in existing_tables:
            dump[table] = []
            print(f"Skip (tidak ada di cPanel DB): {table}")
            continue

        rows = cur.execute(f'SELECT * FROM "{table}"').fetchall()
        cleaned = []
        for r in rows:
            item = {k: normalize_value(k, r[k]) for k in r.keys()}
            cleaned.append(item)
        dump[table] = cleaned
        total += len(cleaned)
        print(f"Exported {table}: {len(cleaned)} rows")

    conn.close()
    OUT_PATH.write_text(json.dumps(dump, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved {total} rows to {OUT_PATH}")


if __name__ == "__main__":
    main()
