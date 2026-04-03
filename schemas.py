from pydantic import BaseModel
from typing import Optional
from datetime import date

class UserCreate(BaseModel):
    username: str
    password: str
    age: Optional[int] = None
    sex: Optional[str] = None
    address: Optional[str] = None
    email: Optional[str] = None
    contact_num: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    username: str
    age: Optional[int] = None
    sex: Optional[str] = None
    address: Optional[str] = None
    email: Optional[str] = None
    contact_num: Optional[str] = None

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    age: Optional[int] = None
    sex: Optional[str] = None
    address: Optional[str] = None
    email: Optional[str] = None
    contact_num: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class HealthDataCreate(BaseModel):
    log_date: Optional[date] = None # Defaults to today on the backend if not provided
    daily_step: int
    blood_pressure: str
    enviroment: str

class HealthDataResponse(HealthDataCreate):
    id: int
    user_id: int
    log_date: date

    class Config:
        from_attributes = True

class GraphDataPoint(BaseModel):
    label: str
    value: int

class AIAnalysisResponse(BaseModel):
    summary: str
    personalized_feedback: str

class PrescriptionSuggestion(BaseModel):
    bp_suggestion: str
    steps_suggestion: str
    misc_suggestion: str

class PrescriptionResponse(BaseModel):
    user: UserResponse
    latest_data: HealthDataResponse
    suggestions: PrescriptionSuggestion
