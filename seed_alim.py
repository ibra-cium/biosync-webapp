import models, database, auth
from datetime import date, timedelta
import random

db = database.SessionLocal()

try:
    # Check if user alim exists
    user = db.query(models.User).filter(models.User.username == "alim").first()
    if not user:
        user = models.User(username="alim", hashed_password=auth.get_password_hash("1234"))
        db.add(user)
        db.commit()
        db.refresh(user)
        print("Created user 'alim'.")

    # Generate 365 days of mock data
    today = date.today()
    for i in range(365, -1, -1):
        log_date = today - timedelta(days=i)
        
        # Upsert logic for seed data
        existing_log = db.query(models.HealthData).filter(
            models.HealthData.user_id == user.id,
            models.HealthData.log_date == log_date
        ).first()
        
        if not existing_log:
            steps = random.randint(4000, 15000)
            bp_sys = random.randint(110, 130)
            bp_dia = random.randint(70, 85)
            bp = f"{bp_sys}/{bp_dia}"
            env = random.choice(["Sunny/Office", "Rainy/Home", "Cloudy/Gym", "Clear/Park", "Snowy/Cabin"])
            
            new_log = models.HealthData(
                user_id=user.id,
                log_date=log_date,
                daily_step=steps,
                blood_pressure=bp,
                enviroment=env
            )
            db.add(new_log)
    
    db.commit()
    print("Database seeding completed for user 'alim' with 365 days of data.")
except Exception as e:
    print(f"Seeding failed: {e}")
finally:
    db.close()
