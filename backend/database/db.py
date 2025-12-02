# backend/database/db.py
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

# Create SQLAlchemy instance WITHOUT binding to app
db = SQLAlchemy(model_class=Base)