from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routes import blog ,auth 
import os
app = FastAPI()
origins = [
    "https://charmask-blog-dst7.vercel.app",
    "http://localhost:5173",
    *[o.strip().rstrip("/") for o in settings.cors_origins.split(",") if o.strip()],
]
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://charmask-blog-dst7-[a-z0-9]+-ahmedelnaggar69\.vercel\.app",
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(blog.router) 
app.include_router(auth.router) 
