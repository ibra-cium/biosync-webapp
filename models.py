from sqlalchemy import Column, Integer, String, ForeignKey, Date, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    
    # Profile info for Prescription
    age = Column(Integer, nullable=True)
    sex = Column(String, nullable=True)
    address = Column(String, nullable=True)
    email = Column(String, nullable=True)
    contact_num = Column(String, nullable=True)

    health_data = relationship("HealthData", back_populates="user", cascade="all, delete-orphan")

class HealthData(Base):
    __tablename__ = "health_data"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    log_date = Column(Date, default=datetime.date.today, nullable=False, index=True)
    
    daily_step = Column(Integer)
    blood_pressure = Column(String)
    enviroment = Column(String)

    user = relationship("User", back_populates="health_data")

    # Enforce one log per day per user
    __table_args__ = (
        UniqueConstraint('user_id', 'log_date', name='uq_user_log_date'),
    )
