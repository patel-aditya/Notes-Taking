from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from database import engine, session
from schemas import Notes
from sqlalchemy.orm import Session
import models

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React development server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect with database
models.Base.metadata.create_all(bind=engine)


def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def greet():
    return {"message": "Welcome to Notes Backend"}


# Create Notes
@app.post("/note")
def add_note(note: Notes, db: Session = Depends(get_db)):
    db_note = models.Notes(**note.model_dump())
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note


# See all notes
@app.get("/notes")
def see_all_notes(db: Session = Depends(get_db)):
    return db.query(models.Notes).all()


# See single note
@app.get("/notes/{id}")
def see_notes_by_id(id: int, db: Session = Depends(get_db)):
    db_note = db.query(models.Notes).filter(models.Notes.id == id).first()
    if db_note:
        return db_note
    return {"message": "Notes Not Found"}


# Update Notes
@app.patch("/note/{id}")
def update_note(id: int, note: Notes, db: Session = Depends(get_db)):
    db_note = db.query(models.Notes).filter(models.Notes.id == id).first()
    if db_note:
        db_note.title = note.title
        db_note.content = note.content
        db.commit()
        db.refresh(db_note)
        return db_note
    return {"message": "Note not found"}


# Delete Note
@app.delete("/note/{id}")
def delete_note(id: int, db: Session = Depends(get_db)):
    db_note = db.query(models.Notes).filter(models.Notes.id == id).first()
    if db_note:
        db.delete(db_note)
        db.commit()
        return {"message": "Note Deleted"}
    return {"message": "Notes not found"}