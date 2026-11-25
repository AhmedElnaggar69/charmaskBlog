from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base , sessionmaker

# conn string
BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'mini.db'}"

engine = create_engine(DATABASE_URL)
sessionlocal = sessionmaker(autoflush=False , autocommit=False , bind=engine)

base = declarative_base()



def get_db():
    db = sessionlocal()
    try:
        yield db
    finally:
        db.close()