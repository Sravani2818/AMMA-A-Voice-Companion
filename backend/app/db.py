import os
import sqlite3
from pathlib import Path


def get_db_path() -> str:
    return os.getenv("DATABASE_PATH", "/app/data/amma.db")


def get_connection() -> sqlite3.Connection:
    db_path = get_db_path()
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def _ensure_user_id_column(conn: sqlite3.Connection, table_name: str, index_name: str) -> None:
    cols = [r["name"] for r in conn.execute(f"PRAGMA table_info({table_name})").fetchall()]
    if "user_id" not in cols:
        conn.execute(f"ALTER TABLE {table_name} ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;")
    conn.execute(f"CREATE INDEX IF NOT EXISTS {index_name} ON {table_name} (user_id, id DESC);")


def init_db() -> None:
    conn = get_connection()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE INDEX IF NOT EXISTS idx_users_email
                ON users (email);

            CREATE TABLE IF NOT EXISTS medications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                medicine_name TEXT NOT NULL,
                dosage TEXT NOT NULL DEFAULT 'Not specified',
                frequency TEXT NOT NULL DEFAULT 'Daily',
                schedule_time TEXT NOT NULL DEFAULT 'As advised',
                notes TEXT NOT NULL DEFAULT '',
                taken_today INTEGER NOT NULL DEFAULT 0,
                last_taken_at TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS health_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                complaint TEXT NOT NULL,
                symptoms TEXT NOT NULL,
                duration TEXT NOT NULL DEFAULT 'Not specified',
                severity TEXT NOT NULL DEFAULT 'Not specified',
                additional_info TEXT NOT NULL DEFAULT '',
                general_guidance TEXT NOT NULL,
                warning_signs TEXT NOT NULL,
                recommended_next_step TEXT NOT NULL,
                doctor_summary TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS memories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                person_or_category TEXT NOT NULL DEFAULT 'General',
                description TEXT NOT NULL DEFAULT '',
                file_name TEXT NOT NULL,
                file_path TEXT NOT NULL,
                mime_type TEXT NOT NULL DEFAULT 'audio/webm',
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS reminders_tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                due_text TEXT NOT NULL DEFAULT 'Soon',
                item_type TEXT NOT NULL DEFAULT 'task',
                completed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL DEFAULT 'Voice Note',
                content TEXT NOT NULL,
                tag TEXT NOT NULL DEFAULT 'General',
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
            """
        )
        _ensure_user_id_column(conn, "medications", "idx_medications_user")
        _ensure_user_id_column(conn, "health_records", "idx_health_records_user")
        _ensure_user_id_column(conn, "memories", "idx_memories_user")
        _ensure_user_id_column(conn, "reminders_tasks", "idx_reminders_tasks_user")
        _ensure_user_id_column(conn, "notes", "idx_notes_user")
        conn.commit()
    finally:
        conn.close()