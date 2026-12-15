import sqlite3
from datetime import datetime
from pathlib import Path

from sqlalchemy import text

from database import base, engine
import models


def dt(v):
    return datetime.fromisoformat(v) if v else None


base.metadata.create_all(bind=engine)

src = sqlite3.connect(Path(__file__).resolve().parent / "mini.db")
src.row_factory = sqlite3.Row
rows = src.execute("SELECT * FROM blogs").fetchall()

with engine.begin() as conn:
    for r in rows:
        conn.execute(
            models.blog.__table__.insert(),
            {
                "Id": r["Id"],
                "title": r["title"],
                "slug": r["slug"],
                "summary": r["summary"],
                "body": r["body"],
                "published": bool(r["published"]),
                "created_at": dt(r["created_at"]),
                "updated_at": dt(r["updated_at"]),
            },
        )
    # without this, the next new post fails with a duplicate id error
    conn.execute(text(
        "SELECT setval(pg_get_serial_sequence('blogs', 'Id'), "
        "(SELECT COALESCE(MAX(\"Id\"), 1) FROM blogs))"
    ))

print(f"copied {len(rows)} rows")