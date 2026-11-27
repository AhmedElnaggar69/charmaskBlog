from fastapi import Depends ,HTTPException,APIRouter ,status
from sqlalchemy.orm import Session
from pydantic import BaseModel


import models as models 
import oauth2
import schema as schema
from database import base , engine , get_db

models.base.metadata.create_all(bind=engine)
router = APIRouter()

admin_only = [Depends(oauth2.get_current_admin)]

@router.post("/createBlog" , response_model=schema.blogResponse, status_code=status.HTTP_201_CREATED, dependencies=admin_only)
def createBlog(blog:schema.blogCreate , db:Session = Depends(get_db)):
    #new_blog = models.blog(**blog.dict())
    new_blog = models.blog(**blog.model_dump())
    try:
        db.add(new_blog)
        db.commit()
        db.refresh(new_blog)
        return new_blog
    
    except Exception as e:
        raise HTTPException( status_code=status.HTTP_409_CONFLICT ,detail= f"conflict with creating a blog: {e}")
       
       
@router.get("/getAllBlogs")
def getall(db:Session = Depends(get_db)):
    blogs = db.query(models.blog).all()
    if not blogs :
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND , detail=f"could not find any blogs")
    return blogs

@router.put("/editBlog/{id}" , response_model=schema.blogResponse , dependencies=admin_only)
def editBlog(new_blog:schema.blogUpdate , id:int , db:Session = Depends(get_db)):
    blog = db.query(models.blog).filter(id==models.blog.Id).first()
    if blog is None:
        raise HTTPException(status_code=404 , detail="could not find blog")
    blog.title = new_blog.title
    blog.slug = new_blog.slug
    blog.summary = new_blog.summary
    blog.body = new_blog.body
    blog.published = new_blog.published
    
    db.commit()
    db.refresh(blog)
    return blog


@router.delete('/deleteBlog/{id}', status_code=status.HTTP_204_NO_CONTENT , dependencies=admin_only)
def deleteBlog(id:int , db:Session = Depends(get_db)):
    blog_query = db.query(models.blog).filter(id==models.blog.Id)
    blog = blog_query.first()
    if blog is None:
        raise HTTPException(status_code=404 , detail="could not find blog")
    blog_query.delete(synchronize_session=False)
    db.commit()
    
@router.get("/getBlog/{slug}", response_model=schema.blogResponse)
def get_blog(slug: str, db: Session = Depends(get_db)):
    blog = (
        db.query(models.blog)
        .filter(models.blog.slug == slug)
        .first()
    )
    if blog is None:
        raise HTTPException(status_code=404, detail="blog not found")
    return blog