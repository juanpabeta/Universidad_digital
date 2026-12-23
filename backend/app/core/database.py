from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


def normalize_database_url(database_url: str) -> str:
    """Use the installed psycopg 3 driver for standard PostgreSQL URLs."""
    for prefix in ("postgres://", "postgresql://"):
        if database_url.startswith(prefix):
            return f"postgresql+psycopg://{database_url[len(prefix):]}"
    return database_url


class Base(DeclarativeBase):
    """Base declarativa para todos los modelos SQLAlchemy."""


engine = create_engine(normalize_database_url(settings.database_url), pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator:
    """Obtener la sesión de base de datos para la petición."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
