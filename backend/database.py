from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from config import settings

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = settings.database_url or f"sqlite:///{BASE_DIR / 'mini.db'}"
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)
    
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
sessionlocal = sessionmaker(autoflush=False, autocommit=False, bind=engine)

base = declarative_base()


def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()