import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=ENV_PATH)


def normalize_database_url(raw_url: str) -> str:
    """Normalisasi URL database agar kompatibel dengan SQLAlchemy 2.x + psycopg2 (Supabase/Render)."""
    url = (raw_url or "").strip()
    if not url:
        return "sqlite:///./app.db"
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg2://", 1)
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg2://", 1)
    return url


DATABASE_URL = normalize_database_url(os.getenv("DATABASE_URL", "sqlite:///./app.db"))
IS_SQLITE = DATABASE_URL.startswith("sqlite")

engine_kwargs = (
    {"connect_args": {"check_same_thread": False}}
    if IS_SQLITE
    else {"poolclass": NullPool, "pool_pre_ping": True}
)

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Dependency untuk menyediakan sesi database per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
