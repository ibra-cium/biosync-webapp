import models, database, auth
from datetime import date, timedelta
import random

db = database.SessionLocal()

try:
    # Check if a user exists
    user = db.query(models.User).filter(models.User.username == "testuser").first()
    if not user:
        user = models.User(username="testuser", hashed_password=auth.get_password_hash("password"))
        db.add(user)
        db.commit()
        db.refresh(user)

    # Generate 30 days of mock data
    today = date.today()
    for i in range(30, -1, -1):
        log_date = today - timedelta(days=i)
        
        # Upsert logic for seed data
        existing_log = db.query(models.HealthData).filter(
            models.HealthData.user_id == user.id,
            models.HealthData.log_date == log_date
        ).first()
        
        if not existing_log:
            steps = random.randint(4000, 12000)
            bp_sys = random.randint(110, 130)
            bp_dia = random.randint(70, 85)
            bp = f"{bp_sys}/{bp_dia}"
            env = random.choice(["Sunny/Office", "Rainy/Home", "Cloudy/Gym", "Clear/Park"])
            
            new_log = models.HealthData(
                user_id=user.id,
                log_date=log_date,
                daily_step=steps,
                blood_pressure=bp,
                enviroment=env
            )
            db.add(new_log)
    
    db.commit()
    print("Database seeding completed.")
except Exception as e:
    print(f"Seeding failed: {e}")
finally:
    db.close()
