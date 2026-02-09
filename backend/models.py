from sqlalchemy import Column, Integer, String, Text, DateTime
from database import Base

class Notes(Base):
    # table name
    __tablename__ = "notes"

    # table columns
    id = Column(Integer, primary_key = True, index = True)
    title = Column(String)
    content = Column(Text)
    created_at = Column(DateTime)