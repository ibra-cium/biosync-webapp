from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from fastapi.security import OAuth2PasswordRequestForm
from typing import List
from datetime import timedelta, date
import calendar

import models
import schemas
import auth
from database import engine, get_db
import ai_service

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="HealthTracker Backend - AI Endpoint Edition")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered bro.")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/user/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

@app.put("/user/profile", response_model=schemas.UserResponse)
def update_profile(
    profile_data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if profile_data.age is not None: current_user.age = profile_data.age
    if profile_data.sex is not None: current_user.sex = profile_data.sex
    if profile_data.address is not None: current_user.address = profile_data.address
    if profile_data.email is not None: current_user.email = profile_data.email
    if profile_data.contact_num is not None: current_user.contact_num = profile_data.contact_num
    
    db.commit()
    db.refresh(current_user)
    return current_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/health", response_model=schemas.HealthDataResponse)
def create_or_update_health_data(
    health_data: schemas.HealthDataCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    target_date = health_data.log_date or date.today()
    existing_log = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id,
        models.HealthData.log_date == target_date
    ).first()

    if existing_log:
        existing_log.daily_step = health_data.daily_step
        existing_log.blood_pressure = health_data.blood_pressure
        existing_log.enviroment = health_data.enviroment
        db.commit()
        db.refresh(existing_log)
        return existing_log
    else:
        new_log = models.HealthData(
            user_id=current_user.id,
            log_date=target_date,
            daily_step=health_data.daily_step,
            blood_pressure=health_data.blood_pressure,
            enviroment=health_data.enviroment
        )
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        return new_log

@app.get("/health", response_model=List[schemas.HealthDataResponse])
def get_all_health_data(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    return db.query(models.HealthData).filter(models.HealthData.user_id == current_user.id).order_by(models.HealthData.log_date.desc()).all()

@app.get("/api/history/{year}/{month}", response_model=List[schemas.HealthDataResponse])
def get_monthly_history(year: int, month: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    logs = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id,
        extract('year', models.HealthData.log_date) == year,
        extract('month', models.HealthData.log_date) == month
    ).order_by(models.HealthData.log_date.asc()).all()
    return logs

@app.get("/api/graphs/weekly", response_model=List[schemas.GraphDataPoint])
def get_weekly_graph(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    seven_days_ago = date.today() - timedelta(days=7)
    logs = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id,
        models.HealthData.log_date >= seven_days_ago
    ).order_by(models.HealthData.log_date.asc()).all()
    
    return [schemas.GraphDataPoint(label=log.log_date.strftime("%a"), value=log.daily_step) for log in logs]

@app.get("/api/graphs/monthly", response_model=List[schemas.GraphDataPoint])
def get_monthly_graph(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    current_month = date.today().month
    current_year = date.today().year
    logs = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id,
        extract('year', models.HealthData.log_date) == current_year,
        extract('month', models.HealthData.log_date) == current_month
    ).order_by(models.HealthData.log_date.asc()).all()
    
    return [schemas.GraphDataPoint(label=str(log.log_date.day), value=log.daily_step) for log in logs]

@app.get("/api/graphs/yearly", response_model=List[schemas.GraphDataPoint])
def get_yearly_graph(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    current_year = date.today().year
    
    results = db.query(
        extract('month', models.HealthData.log_date).label('month'),
        func.avg(models.HealthData.daily_step).label('avg_steps')
    ).filter(
        models.HealthData.user_id == current_user.id,
        extract('year', models.HealthData.log_date) == current_year
    ).group_by(
        extract('month', models.HealthData.log_date)
    ).order_by('month').all()

    data_points = []
    month_dict = {int(r.month): int(r.avg_steps) for r in results}
    
    for month_num in range(1, 13):
        label = calendar.month_abbr[month_num]
        data_points.append(schemas.GraphDataPoint(label=label, value=month_dict.get(month_num, 0)))
        
    return data_points

@app.get("/api/ai/analysis", response_model=schemas.AIAnalysisResponse)
def get_ai_analysis(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    today = date.today()
    logs = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id,
        models.HealthData.log_date == today
    ).all()
    
    if not logs:
        return schemas.AIAnalysisResponse(
            summary="You haven't logged any data today.",
            personalized_feedback="Get off your lazy ass and log something today, chimichanga!"
        )
        
    log_texts = [f"Date: {l.log_date}, Steps: {l.daily_step}, BP: {l.blood_pressure}, Env: {l.enviroment}" for l in logs]
    logs_block = "\n".join(log_texts)
    
    analysis = ai_service.generate_health_summary(logs_block)
    return schemas.AIAnalysisResponse(
        summary=analysis.get("summary", "Analysis failed."),
        personalized_feedback=analysis.get("personalized_feedback", "Go track some steps!")
    )

@app.get("/prescription/latest", response_model=schemas.PrescriptionResponse)
def get_latest_prescription(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    latest_log = db.query(models.HealthData).filter(
        models.HealthData.user_id == current_user.id
    ).order_by(models.HealthData.log_date.desc()).first()

    if not latest_log:
        raise HTTPException(status_code=404, detail="No health data found for prescription generation.")

    # Suggestion Logic
    # BP: systolic/diastolic (e.g. 120/80)
    bp_parts = latest_log.blood_pressure.split('/')
    bp_sugg = "Irregular BP"
    if len(bp_parts) == 2:
        try:
            sys = int(bp_parts[0])
            dia = int(bp_parts[1])
            if 90 <= sys <= 130 and 60 <= dia <= 85:
                bp_sugg = "Blood Pressure is Normal"
            elif sys > 130 or dia > 85:
                bp_sugg = "High Blood Pressure Detected"
            else:
                bp_sugg = "Low Blood Pressure Detected"
        except:
            pass

    # Steps: minimum 5000
    steps_sugg = "Movement Needed"
    if latest_log.daily_step >= 5000:
        steps_sugg = "Daily Step Goal Achieved"
    else:
        steps_sugg = f"Step count low ({latest_log.daily_step}). Walk more!"

    # Misc suggestion
    misc_sugg = f"Keep maintaining room temperature. Environment noted as: {latest_log.enviroment}."

    suggestions = schemas.PrescriptionSuggestion(
        bp_suggestion=bp_sugg,
        steps_suggestion=steps_sugg,
        misc_suggestion=misc_sugg
    )

    return schemas.PrescriptionResponse(
        user=current_user,
        latest_data=latest_log,
        suggestions=suggestions
    )
