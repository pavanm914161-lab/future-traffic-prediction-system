"""
Machine Learning Service for Traffic Prediction and Congestion Analysis
Loads trained model pipeline and metadata to serve real-time predictions and 15-day forecasts.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

MODEL_PATH = "/home/antigravity/ml/models/traffic_model.joblib"
METADATA_PATH = "/home/antigravity/ml/models/model_metadata.json"

class MLService:
    def __init__(self):
        self.artifacts = None
        self.metadata = None
        self.is_loaded = False
        self._load_models()

    def _load_models(self):
        try:
            if os.path.exists(MODEL_PATH) and os.path.exists(METADATA_PATH):
                self.artifacts = joblib.load(MODEL_PATH)
                with open(METADATA_PATH, "r") as f:
                    self.metadata = json.load(f)
                self.is_loaded = True
                print("ML models and metadata loaded successfully.")
            else:
                print("Model files not found. Please train models first.")
        except Exception as e:
            print(f"Error loading ML models: {e}")
            self.is_loaded = False

    def get_model_info(self):
        if not self.is_loaded:
            return {"status": "not_loaded", "message": "ML Model is not yet trained or loaded."}
        return {
            "status": "ready",
            "model_version": self.metadata.get("model_version"),
            "trained_date": self.metadata.get("trained_date"),
            "champion_model": self.metadata.get("champion_model"),
            "total_training_samples": self.metadata.get("total_training_samples"),
            "total_test_samples": self.metadata.get("total_test_samples"),
            "evaluation_metrics": self.metadata.get("evaluation_metrics"),
            "corridors": self.metadata.get("corridors"),
            "targets": self.metadata.get("targets"),
            "features": self.metadata.get("features")
        }

    def _prepare_feature_row(self, dt: datetime, corridor_id="CORR_01", road_type="Highway",
                             road_capacity=4200, free_flow_speed=100.0,
                             weather="Clear", temp_c=22.0, precip_mm=0.0):
        hour = dt.hour
        day_of_week = dt.weekday()
        day_of_month = dt.day
        month = dt.month
        is_weekend = int(day_of_week >= 5)
        
        # Holidays
        holidays = {(1, 1), (1, 20), (2, 17), (5, 26), (7, 4), (9, 1), (10, 13), (11, 11), (11, 27), (12, 25)}
        is_holiday = int((month, day_of_month) in holidays)
        
        sin_hour = np.sin(2 * np.pi * hour / 24.0)
        cos_hour = np.cos(2 * np.pi * hour / 24.0)
        sin_dow = np.sin(2 * np.pi * day_of_week / 7.0)
        cos_dow = np.cos(2 * np.pi * day_of_week / 7.0)
        sin_month = np.sin(2 * np.pi * month / 12.0)
        cos_month = np.cos(2 * np.pi * month / 12.0)
        
        is_morning_peak = int((7 <= hour <= 9) and not is_weekend)
        is_evening_peak = int((16 <= hour <= 19) and not is_weekend)
        
        row = {
            "corridor_id": corridor_id,
            "road_type": road_type,
            "weather_condition": weather,
            "road_capacity": road_capacity,
            "free_flow_speed": free_flow_speed,
            "hour": hour,
            "day_of_week": day_of_week,
            "day_of_month": day_of_month,
            "month": month,
            "is_weekend": is_weekend,
            "is_holiday": is_holiday,
            "temperature_c": temp_c,
            "precipitation_mm": precip_mm,
            "sin_hour": sin_hour,
            "cos_hour": cos_hour,
            "sin_dow": sin_dow,
            "cos_dow": cos_dow,
            "sin_month": sin_month,
            "cos_month": cos_month,
            "is_morning_peak": is_morning_peak,
            "is_evening_peak": is_evening_peak
        }
        return pd.DataFrame([row])

    def predict_single(self, target_dt: datetime, corridor_id="CORR_01", road_type="Highway",
                       road_capacity=4200, free_flow_speed=100.0,
                       weather="Clear", temp_c=22.0, precip_mm=0.0):
        if not self.is_loaded:
            raise RuntimeError("ML Model is not loaded")
            
        df_row = self._prepare_feature_row(
            target_dt, corridor_id, road_type, road_capacity, free_flow_speed, weather, temp_c, precip_mm
        )
        
        preprocessor = self.artifacts["preprocessor"]
        X_proc = preprocessor.transform(df_row)
        
        # XGBoost models per target
        xgb_models = self.artifacts["xgb_models"]
        
        veh_count = float(xgb_models["vehicle_count"].predict(X_proc)[0])
        avg_speed = float(xgb_models["average_speed_kmh"].predict(X_proc)[0])
        congestion_pct = float(xgb_models["congestion_percentage"].predict(X_proc)[0])
        
        # Enforce physical bounds
        veh_count = max(50.0, round(veh_count, 1))
        avg_speed = max(10.0, min(free_flow_speed * 1.1, round(avg_speed, 1)))
        congestion_pct = max(0.0, min(100.0, round(congestion_pct, 1)))
        
        # Calculate vehicle density (Greenshields formulation k = q / v)
        # veh_count is veh/hr, avg_speed is km/h -> density = veh/km
        density = round(veh_count / max(avg_speed, 10.0), 1)
        
        # Categorize
        if congestion_pct <= 30.0:
            level = "Low"
            color = "#10B981" # Green
        elif congestion_pct <= 60.0:
            level = "Moderate"
            color = "#F59E0B" # Yellow/Amber
        elif congestion_pct <= 80.0:
            level = "Heavy"
            color = "#F97316" # Orange
        else:
            level = "Severe"
            color = "#EF4444" # Red
            
        return {
            "prediction_date": target_dt.strftime("%Y-%m-%d %H:%M:%S"),
            "predicted_vehicle_count": veh_count,
            "predicted_speed_kmh": avg_speed,
            "predicted_density_veh_km": density,
            "congestion_percentage": congestion_pct,
            "congestion_level": level,
            "congestion_color": color,
            "free_flow_speed": free_flow_speed,
            "road_capacity": road_capacity,
            "model_champion": self.metadata.get("champion_model", "XGBoost"),
            "model_version": self.metadata.get("model_version", "v1.4.0")
        }

    def generate_15_day_forecast(self, start_date_str: str, time_str="08:30",
                                 corridor_id="CORR_01", road_type="Highway",
                                 road_capacity=4200, free_flow_speed=100.0):
        """
        Generates 15 consecutive daily traffic predictions.
        """
        try:
            base_date = datetime.strptime(start_date_str, "%Y-%m-%d")
        except Exception:
            base_date = datetime.now()
            
        try:
            hour_part, min_part = map(int, time_str.split(":"))
        except Exception:
            hour_part, min_part = 8, 30
            
        forecast_days = []
        day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        
        for i in range(15):
            target_date = base_date + timedelta(days=i)
            target_dt = target_date.replace(hour=hour_part, minute=min_part)
            
            # Realistic synthetic weather variation over the 15-day period
            weather_cycle = ["Clear", "Clear", "Cloudy", "Rain", "Clear", "Clear", "Drizzle", "Clear", "Cloudy", "Rain", "Clear", "Clear", "Clear", "Cloudy", "Clear"]
            weather = weather_cycle[i % len(weather_cycle)]
            precip = 4.5 if weather == "Rain" else (1.0 if weather == "Drizzle" else 0.0)
            temp = round(20.0 + 3.0 * np.sin(i / 15.0 * np.pi) + (np.random.rand() - 0.5) * 3, 1)
            
            pred = self.predict_single(
                target_dt,
                corridor_id=corridor_id,
                road_type=road_type,
                road_capacity=road_capacity,
                free_flow_speed=free_flow_speed,
                weather=weather,
                temp_c=temp,
                precip_mm=precip
            )
            
            forecast_days.append({
                "day_index": i + 1,
                "date": target_date.strftime("%Y-%m-%d"),
                "day_of_week": day_names[target_date.weekday()],
                "is_weekend": target_date.weekday() >= 5,
                "weather": weather,
                "temperature_c": temp,
                "predicted_vehicle_count": pred["predicted_vehicle_count"],
                "predicted_speed_kmh": pred["predicted_speed_kmh"],
                "predicted_density_veh_km": pred["predicted_density_veh_km"],
                "congestion_percentage": pred["congestion_percentage"],
                "congestion_level": pred["congestion_level"],
                "congestion_color": pred["congestion_color"]
            })
            
        # 24-Hour Diurnal Profile for Day 1
        day1_hourly = []
        for h in range(24):
            h_dt = base_date.replace(hour=h, minute=0)
            h_pred = self.predict_single(
                h_dt,
                corridor_id=corridor_id,
                road_type=road_type,
                road_capacity=road_capacity,
                free_flow_speed=free_flow_speed
            )
            day1_hourly.append({
                "hour": f"{h:02d}:00",
                "vehicle_count": h_pred["predicted_vehicle_count"],
                "average_speed_kmh": h_pred["predicted_speed_kmh"],
                "congestion_percentage": h_pred["congestion_percentage"],
                "congestion_level": h_pred["congestion_level"]
            })
            
        return {
            "start_date": base_date.strftime("%Y-%m-%d"),
            "target_time": f"{hour_part:02d}:{min_part:02d}",
            "forecast_days": forecast_days,
            "diurnal_24h_profile": day1_hourly,
            "summary": {
                "avg_15day_congestion": round(float(np.mean([d["congestion_percentage"] for d in forecast_days])), 1),
                "peak_congestion_day": max(forecast_days, key=lambda x: x["congestion_percentage"])["date"],
                "lowest_congestion_day": min(forecast_days, key=lambda x: x["congestion_percentage"])["date"],
                "avg_vehicle_count": int(np.mean([d["predicted_vehicle_count"] for d in forecast_days])),
                "avg_speed_kmh": round(float(np.mean([d["predicted_speed_kmh"] for d in forecast_days])), 1)
            }
        }

ml_service = MLService()
