from pydantic import BaseModel , ConfigDict
from typing import Optional

from datetime import datetime
class blogBase(BaseModel):
    title : str
    slug:str
    summary:str
    body:str
    published:bool = False
    
class blogCreate(blogBase):
    pass

class blogUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    summary: Optional[str] = None
    body: Optional[str] = None
    published: Optional[bool] = None
    
class blogResponse(blogBase):
    Id:int
    created_at:datetime
    updated_at: Optional[datetime] = None
    # lets Pydantic read directly from SQLAlchemy objects
    model_config = ConfigDict(from_attributes=True)
    
class Token(BaseModel):
    access_token: str
    token_type: str
