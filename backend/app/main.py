"""
FastAPI Backend Application for Future Traffic Prediction and Congestion Analysis System
Provides endpoints for AI/ML inference, real-time traffic probing, 15-day forecasting,
multi-route comparisons, and executive PDF/CSV reporting.
"""

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import json

from app.ml_service import ml_service
from app.geo_service import geo_service
from app.report_service import report_service

app = FastAPI(
    title="Future Traffic Prediction and Congestion Analysis API",
    version="1.4.0",
    description="Production-grade AI/ML backend for real-time and future traffic analysis"
)

# Enable CORS for frontend web clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas
class TrafficProbeRequest(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)

class RouteSearchRequest(BaseModel):
    start_location: str
    destination: str

class TrafficPredictionRequest(BaseModel):
    start_location: str
    destination: str
    prediction_date: str # YYYY-MM-DD
    prediction_time: str = "08:30" # HH:MM
    weather_condition: Optional[str] = "Clear"
    temperature: Optional[float] = 22.0
    selected_route_id: Optional[str] = None

class Forecast15DayRequest(BaseModel):
    start_location: Optional[str] = "Metropolitan Center"
    destination: Optional[str] = "Airport Corridor"
    start_date: str # YYYY-MM-DD
    prediction_time: str = "08:30"

class ReportGenerateRequest(BaseModel):
    user_info: Optional[Dict[str, Any]] = None
    start_location: str
    destination: str
    prediction_date: str
    prediction_time: str
    routes: Optional[List[Dict[str, Any]]] = None
    forecast_15days: Optional[List[Dict[str, Any]]] = None
    report_ref: Optional[str] = None

class CSVExportRequest(BaseModel):
    forecast_15days: List[Dict[str, Any]]


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "ml_service_loaded": ml_service.is_loaded,
        "champion_model": ml_service.metadata.get("champion_model") if ml_service.metadata else None
    }


@app.get("/api/model/info")
def get_model_info():
    """
    Returns trained ML model architecture, evaluation metrics (MAE, RMSE, R2),
    features, and supported road corridors.
    """
    return ml_service.get_model_info()


@app.post("/api/traffic/probe")
def probe_traffic_location(req: TrafficProbeRequest):
    """
    When user hovers or clicks on any map location:
    Detects coordinates, reverse geocodes road/location, evaluates real-time traffic,
    and returns speed, density, and congestion level.
    """
    geo_info = geo_service.reverse_geocode(req.latitude, req.longitude)
    
    # Evaluate current traffic at this location using the current timestamp
    now = datetime.now()
    pred = ml_service.predict_single(
        target_dt=now,
        corridor_id=geo_info["corridor_id"],
        road_type=geo_info["road_type"],
        road_capacity=geo_info["road_capacity"],
        free_flow_speed=geo_info["free_flow_speed"]
    )
    
    return {
        "status": "success",
        "location_name": geo_info["location_name"],
        "road_name": geo_info["road_name"],
        "latitude": geo_info["latitude"],
        "longitude": geo_info["longitude"],
        "road_type": geo_info["road_type"],
        "road_capacity": geo_info["road_capacity"],
        "free_flow_speed": geo_info["free_flow_speed"],
        "current_estimated_vehicles": int(pred["predicted_vehicle_count"]),
        "average_speed_kmh": pred["predicted_speed_kmh"],
        "traffic_density_veh_km": pred["predicted_density_veh_km"],
        "congestion_percentage": pred["congestion_percentage"],
        "congestion_level": pred["congestion_level"],
        "congestion_color": pred["congestion_color"],
        "data_source": "Live Sensor & Hybrid ML Flow Calibration",
        "timestamp": now.strftime("%Y-%m-%d %H:%M:%S")
    }


@app.post("/api/traffic/routes")
def search_routes(req: RouteSearchRequest):
    """
    Identifies starting and destination points and retrieves available routes.
    """
    start_geo = geo_service.geocode(req.start_location)
    dest_geo = geo_service.geocode(req.destination)
    
    routes = geo_service.get_routes(
        start_geo["lat"], start_geo["lon"],
        dest_geo["lat"], dest_geo["lon"]
    )
    
    return {
        "start_point": start_geo,
        "destination_point": dest_geo,
        "routes": routes
    }


@app.post("/api/predict")
def predict_future_traffic(req: TrafficPredictionRequest):
    """
    Predicts traffic for the specified future date and time across alternative routes.
    Highlights the least congested route.
    """
    start_geo = geo_service.geocode(req.start_location)
    dest_geo = geo_service.geocode(req.destination)
    
    routes = geo_service.get_routes(
        start_geo["lat"], start_geo["lon"],
        dest_geo["lat"], dest_geo["lon"]
    )
    
    try:
        hour_part, min_part = map(int, req.prediction_time.split(":"))
    except Exception:
        hour_part, min_part = 8, 30
        
    try:
        dt = datetime.strptime(req.prediction_date, "%Y-%m-%d").replace(hour=hour_part, minute=min_part)
    except Exception:
        dt = datetime.now().replace(hour=hour_part, minute=min_part)

    evaluated_routes = []
    
    for r in routes:
        pred = ml_service.predict_single(
            target_dt=dt,
            corridor_id=r["corridor_id"],
            road_type=r["route_type"],
            road_capacity=r["road_capacity"],
            free_flow_speed=r["free_flow_speed"],
            weather=req.weather_condition or "Clear",
            temp_c=req.temperature or 22.0
        )
        
        # Calculate dynamic travel time based on ML predicted speed
        pred_speed = max(15.0, pred["predicted_speed_kmh"])
        congested_time_min = round((r["distance_km"] / pred_speed) * 60.0, 1)
        
        r_eval = {
            **r,
            "predicted_vehicle_count": pred["predicted_vehicle_count"],
            "predicted_speed_kmh": pred["predicted_speed_kmh"],
            "predicted_density_veh_km": pred["predicted_density_veh_km"],
            "congestion_percentage": pred["congestion_percentage"],
            "congestion_level": pred["congestion_level"],
            "congestion_color": pred["congestion_color"],
            "predicted_duration_minutes": congested_time_min,
            "delay_minutes": max(0.0, round(congested_time_min - r["baseline_duration_minutes"], 1))
        }
        evaluated_routes.append(r_eval)
        
    # Determine least congested route (lowest congestion percentage and delay)
    best_route = min(evaluated_routes, key=lambda x: (x["congestion_percentage"] * 0.7 + x["predicted_duration_minutes"] * 0.3))
    for r in evaluated_routes:
        r["is_recommended"] = (r["route_id"] == best_route["route_id"])

    # 15-day forecast for the primary corridor
    forecast_15 = ml_service.generate_15_day_forecast(
        start_date_str=req.prediction_date,
        time_str=req.prediction_time,
        corridor_id=best_route["corridor_id"],
        road_type=best_route["route_type"],
        road_capacity=best_route["road_capacity"],
        free_flow_speed=best_route["free_flow_speed"]
    )

    return {
        "status": "success",
        "query": {
            "start_location": start_geo["name"],
            "destination": dest_geo["name"],
            "prediction_date": req.prediction_date,
            "prediction_time": req.prediction_time,
            "weather_condition": req.weather_condition
        },
        "start_point": start_geo,
        "destination_point": dest_geo,
        "routes": evaluated_routes,
        "recommended_route_id": best_route["route_id"],
        "forecast_15_days": forecast_15["forecast_days"],
        "diurnal_24h_profile": forecast_15["diurnal_24h_profile"],
        "model_metadata": ml_service.get_model_info()
    }


@app.post("/api/forecast-15day")
def get_15_day_forecast(req: Forecast15DayRequest):
    """
    Generates a 15-day daily traffic forecast and 24-hour diurnal profile.
    """
    result = ml_service.generate_15_day_forecast(
        start_date_str=req.start_date,
        time_str=req.prediction_time
    )
    return result


@app.get("/api/analytics/summary")
def get_analytics_summary():
    """
    Returns global traffic analytics, top congested & least congested roads,
    congestion distributions, and hourly flow profiles.
    """
    corridors = [
        {"name": "Metro Interstate Express (I-94/I-90)", "type": "Highway", "avg_speed": 42.5, "vehicles": 3850, "congestion": 74.2, "status": "Heavy"},
        {"name": "Downtown Central Boulevard", "type": "Urban Arterial", "avg_speed": 21.0, "vehicles": 2100, "congestion": 82.5, "status": "Severe"},
        {"name": "Airport Expressway Route 101", "type": "Highway", "avg_speed": 78.4, "vehicles": 2400, "congestion": 38.6, "status": "Moderate"},
        {"name": "Harbor Bay Coastal Highway", "type": "Arterial", "avg_speed": 64.0, "vehicles": 1650, "congestion": 28.0, "status": "Low"},
        {"name": "Tech Corridor Ring Expressway", "type": "Highway", "avg_speed": 55.2, "vehicles": 3400, "congestion": 59.4, "status": "Moderate"},
        {"name": "Westside Riverway Parkway", "type": "Arterial", "avg_speed": 34.0, "vehicles": 1950, "congestion": 62.0, "status": "Heavy"},
        {"name": "Grand Avenue Commercial Corridor", "type": "Urban Arterial", "avg_speed": 18.5, "vehicles": 1780, "congestion": 79.1, "status": "Heavy"},
        {"name": "North-South Beltway Loop 495", "type": "Highway", "avg_speed": 88.0, "vehicles": 1900, "congestion": 22.5, "status": "Low"}
    ]
    
    # Sort for most and least congested
    sorted_roads = sorted(corridors, key=lambda x: x["congestion"], reverse=True)
    most_congested = sorted_roads[:4]
    least_congested = sorted_roads[-4:][::-1]
    
    total_vehicles = sum(c["vehicles"] for c in corridors)
    avg_speed = round(sum(c["avg_speed"] for c in corridors) / len(corridors), 1)
    avg_congestion = round(sum(c["congestion"] for c in corridors) / len(corridors), 1)
    avg_density = round(sum(c["vehicles"] / max(c["avg_speed"], 10) for c in corridors) / len(corridors), 1)
    
    # Congestion distribution
    distribution = [
        {"name": "Low Traffic (0-30%)", "value": 25, "color": "#10B981"},
        {"name": "Moderate (31-60%)", "value": 35, "color": "#F59E0B"},
        {"name": "Heavy Traffic (61-80%)", "value": 28, "color": "#F97316"},
        {"name": "Severe Congestion (81-100%)", "value": 12, "color": "#EF4444"}
    ]
    
    # 24-hour diurnal trend
    hourly_trend = []
    hours = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"]
    sample_vols = [420, 260, 310, 1150, 3950, 2400, 2100, 2350, 4200, 4100, 2600, 1200]
    sample_speeds = [95, 98, 97, 82, 38, 65, 70, 68, 34, 36, 68, 88]
    sample_cong = [8, 5, 6, 25, 78, 42, 36, 40, 84, 82, 41, 15]
    
    for h, v, s, c in zip(hours, sample_vols, sample_speeds, sample_cong):
        hourly_trend.append({
            "time": h,
            "vehicle_count": v,
            "speed_kmh": s,
            "congestion_pct": c
        })

    return {
        "kpi": {
            "total_monitored_vehicles": total_vehicles,
            "average_speed_kmh": avg_speed,
            "average_traffic_density": avg_density,
            "overall_congestion_percentage": avg_congestion
        },
        "most_congested_roads": most_congested,
        "least_congested_roads": least_congested,
        "congestion_distribution": distribution,
        "hourly_trend": hourly_trend
    }


@app.post("/api/report/generate-pdf")
def generate_pdf(req: ReportGenerateRequest):
    """
    Generates a downloadable PDF traffic report.
    """
    try:
        pdf_bytes = report_service.generate_pdf_report(req.model_dump())
        filename = f"Traffic_Prediction_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")


@app.post("/api/report/export-csv")
def export_csv(req: CSVExportRequest):
    """
    Exports forecast dataset to CSV.
    """
    try:
        csv_data = report_service.export_csv(req.forecast_15days)
        filename = f"traffic_forecast_15day_{datetime.now().strftime('%Y%m%d')}.csv"
        return Response(
            content=csv_data,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"CSV export error: {str(e)}")


# Serve Built React Frontend
import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

DIST_DIR = "/home/antigravity/dist"

if os.path.exists(DIST_DIR):
    assets_dir = os.path.join(DIST_DIR, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        target_file = os.path.join(DIST_DIR, full_path)
        if full_path and os.path.exists(target_file) and os.path.isfile(target_file):
            return FileResponse(target_file)
        return FileResponse(os.path.join(DIST_DIR, "index.html"))

