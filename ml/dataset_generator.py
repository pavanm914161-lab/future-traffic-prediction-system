"""
Historical Traffic Dataset Generator
Generates realistic multi-corridor historical traffic data with traffic flow theory
(Greenshields model, diurnal commute peaks, weekend shifts, weather degradation, and noise).
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_traffic_dataset(output_path="/home/antigravity/ml/data/historical_traffic.csv", n_days=365):
    np.random.seed(42)
    start_date = datetime(2025, 1, 1, 0, 0, 0)
    
    corridors = [
        {"id": "CORR_01", "road_name": "Metro Interstate Express (I-94/I-90)", "type": "Highway", "capacity": 4500, "free_speed": 105.0, "jam_density": 140.0},
        {"id": "CORR_02", "road_name": "Downtown Central Boulevard", "type": "Urban Arterial", "capacity": 2200, "free_speed": 60.0, "jam_density": 110.0},
        {"id": "CORR_03", "road_name": "Airport Expressway Route 101", "type": "Highway", "capacity": 3800, "free_speed": 95.0, "jam_density": 130.0},
        {"id": "CORR_04", "road_name": "Harbor Bay Coastal Highway", "type": "Arterial", "capacity": 2800, "free_speed": 75.0, "jam_density": 120.0},
        {"id": "CORR_05", "road_name": "Tech Corridor Ring Expressway", "type": "Highway", "capacity": 4200, "free_speed": 100.0, "jam_density": 135.0},
        {"id": "CORR_06", "road_name": "Westside Riverway Parkway", "type": "Arterial", "capacity": 2500, "free_speed": 70.0, "jam_density": 115.0},
        {"id": "CORR_07", "road_name": "Grand Avenue Commercial Corridor", "type": "Urban Arterial", "capacity": 1900, "free_speed": 50.0, "jam_density": 105.0},
        {"id": "CORR_08", "road_name": "North-South Beltway Loop 495", "type": "Highway", "capacity": 4000, "free_speed": 100.0, "jam_density": 130.0},
    ]

    # Major Federal / Regional Holidays (month, day)
    holidays = {(1, 1), (1, 20), (2, 17), (5, 26), (7, 4), (9, 1), (10, 13), (11, 11), (11, 27), (12, 25)}
    
    records = []
    
    # Generate hourly records for each corridor
    total_hours = n_days * 24
    
    for c in corridors:
        corr_id = c["id"]
        road_name = c["road_name"]
        road_type = c["type"]
        capacity = c["capacity"]
        v_free = c["free_speed"]
        k_jam = c["jam_density"]
        
        for h_step in range(total_hours):
            current_time = start_date + timedelta(hours=h_step)
            hour = current_time.hour
            day_of_week = current_time.weekday() # 0=Mon, 6=Sun
            month = current_time.month
            day_of_month = current_time.day
            is_weekend = int(day_of_week >= 5)
            is_holiday = int((month, day_of_month) in holidays)
            
            # Weather simulation
            # Seasonal temperature
            temp_baseline = 15.0 + 12.0 * np.sin((month - 4) / 12.0 * 2 * np.pi) # warm summer, cold winter
            daily_temp_cycle = 5.0 * np.sin((hour - 8) / 24.0 * 2 * np.pi)
            temperature = round(temp_baseline + daily_temp_cycle + np.random.normal(0, 2.5), 1)
            
            weather_roll = np.random.rand()
            if weather_roll < 0.70:
                weather = "Clear"
                precipitation = 0.0
                weather_speed_penalty = 1.00
            elif weather_roll < 0.85:
                weather = "Cloudy"
                precipitation = 0.0
                weather_speed_penalty = 0.98
            elif weather_roll < 0.95:
                weather = "Rain"
                precipitation = round(np.random.uniform(0.5, 8.0), 1)
                weather_speed_penalty = 0.82
            elif weather_roll < 0.98:
                weather = "Drizzle"
                precipitation = round(np.random.uniform(0.1, 1.5), 1)
                weather_speed_penalty = 0.92
            else:
                weather = "Mist/Fog"
                precipitation = 0.0
                weather_speed_penalty = 0.85
                
            # Diurnal baseline demand ratio
            if is_weekend or is_holiday:
                # Weekend curve: late morning rise, afternoon peak, early night taper
                base_demand = 0.15 + 0.60 * np.exp(-((hour - 14) ** 2) / 28.0)
            else:
                # Weekday bimodal curve: Morning peak (7-9 AM) and Evening peak (16-18 PM)
                morning_peak = 0.75 * np.exp(-((hour - 8.2) ** 2) / 3.5)
                evening_peak = 0.85 * np.exp(-((hour - 17.5) ** 2) / 4.2)
                midday_flow = 0.45 * np.exp(-((hour - 13.0) ** 2) / 15.0)
                night_flow = 0.12
                base_demand = max(night_flow, morning_peak + evening_peak + midday_flow)
                
            # Random fluctuations and incident shocks
            noise = np.random.normal(1.0, 0.07)
            incident_shock = 1.0
            if np.random.rand() < 0.015: # occasional traffic incident/spillover
                incident_shock = np.random.uniform(1.2, 1.45)
                
            effective_demand = min(1.15, base_demand * noise * incident_shock)
            
            # Vehicle volume (vehicles/hour)
            volume = int(round(capacity * effective_demand))
            volume = max(50, volume)
            
            # Traffic Density k (vehicles per km) via Greenshields & queueing
            # k ratio roughly scales with demand
            density_ratio = min(0.92, (effective_demand ** 1.35))
            density = round(density_ratio * k_jam, 1)
            
            # Speed calculation using modified Greenshields model:
            # v = v_free * (1 - (k / k_jam)^gamma) * weather_penalty
            speed_ratio = max(0.12, 1.0 - (density / k_jam) ** 1.15)
            avg_speed = round(v_free * speed_ratio * weather_speed_penalty * np.random.normal(1.0, 0.03), 1)
            avg_speed = max(10.0, min(v_free * 1.05, avg_speed))
            
            # Congestion percentage: relative speed loss and density saturation
            speed_loss_pct = max(0.0, (1.0 - (avg_speed / v_free))) * 100.0
            density_pct = (density / k_jam) * 100.0
            congestion_pct = round(0.55 * speed_loss_pct + 0.45 * density_pct, 1)
            congestion_pct = max(0.0, min(100.0, congestion_pct))
            
            # Congestion Category
            if congestion_pct <= 30.0:
                congestion_level = "Low"
            elif congestion_pct <= 60.0:
                congestion_level = "Moderate"
            elif congestion_pct <= 80.0:
                congestion_level = "Heavy"
            else:
                congestion_level = "Severe"
                
            records.append({
                "timestamp": current_time.strftime("%Y-%m-%d %H:%M:%S"),
                "corridor_id": corr_id,
                "road_name": road_name,
                "road_type": road_type,
                "road_capacity": capacity,
                "free_flow_speed": v_free,
                "hour": hour,
                "day_of_week": day_of_week,
                "day_of_month": day_of_month,
                "month": month,
                "is_weekend": is_weekend,
                "is_holiday": is_holiday,
                "temperature_c": temperature,
                "precipitation_mm": precipitation,
                "weather_condition": weather,
                "vehicle_count": volume,
                "vehicle_density": density,
                "average_speed_kmh": avg_speed,
                "congestion_percentage": congestion_pct,
                "congestion_level": congestion_level
            })
            
    df = pd.DataFrame(records)
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} historical traffic records saved to {output_path}")
    print("Corridors covered:")
    print(df["road_name"].value_counts())
    print("\nDataset summary statistics:")
    print(df[["vehicle_count", "average_speed_kmh", "vehicle_density", "congestion_percentage"]].describe())

if __name__ == "__main__":
    generate_traffic_dataset()
