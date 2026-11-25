from sqlalchemy import Column , Integer , String , Boolean , TIMESTAMP , Text ,func

from database import base
class blog(base):
    __tablename__ = "blogs"
    
    Id = Column(Integer , primary_key = True , nullable = False)
    title = Column(String, nullable = False)
    slug = Column(String(200), unique=True, nullable=False, index=True)
        
    summary = Column(String, nullable=False)
    
    body = Column(Text, nullable = False)
    published = Column(Boolean, nullable = False , default=False)
    
    created_at = Column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )
    # onupdate makes this change on every UPDATE, not just on insert
    updated_at = Column(
        TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    