from fastapi import FastAPI , Depends ,HTTPException,status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from typing import List
from pydantic import BaseModel


import models as models 
import schema as schema
from database import base , engine , get_db
from routes import blog ,auth 

models.base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(blog.router) 
app.include_router(auth.router) 
