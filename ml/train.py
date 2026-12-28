"""
Traffic Congestion and Flow Machine Learning Training Pipeline
Trains Random Forest and XGBoost Regression models on historical traffic datasets.
Evaluates using MAE, RMSE, and R2.
Saves the trained model artifacts and performance metrics.
"""

import json
import os
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
import xgboost as xgb

def extract_features(df):
    df = df.copy()
    
    # Cyclical hour features
    df["sin_hour"] = np.sin(2 * np.pi * df["hour"] / 24.0)
    df["cos_hour"] = np.cos(2 * np.pi * df["hour"] / 24.0)
    
    # Cyclical day of week features
    df["sin_dow"] = np.sin(2 * np.pi * df["day_of_week"] / 7.0)
    df["cos_dow"] = np.cos(2 * np.pi * df["day_of_week"] / 7.0)
    
    # Cyclical month features
    df["sin_month"] = np.sin(2 * np.pi * df["month"] / 12.0)
    df["cos_month"] = np.cos(2 * np.pi * df["month"] / 12.0)
    
    # Peak hour binary indicators
    df["is_morning_peak"] = ((df["hour"] >= 7) & (df["hour"] <= 9) & (df["is_weekend"] == 0)).astype(int)
    df["is_evening_peak"] = ((df["hour"] >= 16) & (df["hour"] <= 19) & (df["is_weekend"] == 0)).astype(int)
    
    return df

def train_and_evaluate(data_path="/home/antigravity/ml/data/historical_traffic.csv", models_dir="/home/antigravity/ml/models"):
    os.makedirs(models_dir, exist_ok=True)
    print(f"Loading historical traffic dataset from {data_path}...")
    df = pd.read_csv(data_path)
    
    print(f"Dataset shape: {df.shape}")
    print(f"Missing values check: {df.isnull().sum().to_dict()}")
    
    # Feature extraction
    df = extract_features(df)
    
    # Chronological sort and split
    df["dt"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values(by="dt").reset_index(drop=True)
    
    # Chronological split: 80% train, 20% test
    split_idx = int(len(df) * 0.80)
    train_df = df.iloc[:split_idx]
    test_df = df.iloc[split_idx:]
    print(f"Train samples: {len(train_df)}, Test samples: {len(test_df)}")
    
    categorical_features = ["corridor_id", "road_type", "weather_condition"]
    numerical_features = [
        "road_capacity", "free_flow_speed", "hour", "day_of_week", "day_of_month",
        "month", "is_weekend", "is_holiday", "temperature_c", "precipitation_mm",
        "sin_hour", "cos_hour", "sin_dow", "cos_dow", "sin_month", "cos_month",
        "is_morning_peak", "is_evening_peak"
    ]
    
    feature_columns = categorical_features + numerical_features
    target_columns = ["vehicle_count", "average_speed_kmh", "congestion_percentage"]
    
    X_train = train_df[feature_columns]
    y_train = train_df[target_columns]
    
    X_test = test_df[feature_columns]
    y_test = test_df[target_columns]
    
    # Preprocessor
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), numerical_features),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical_features)
        ]
    )
    
    print("Fitting preprocessor...")
    X_train_proc = preprocessor.fit_transform(X_train)
    X_test_proc = preprocessor.transform(X_test)
    
    print(f"Processed feature matrix dimensions: {X_train_proc.shape[1]} features")
    
    models_evaluation = {}
    
    # 1. Random Forest Regressor
    print("\n--- Training Random Forest Regressor ---")
    rf_model = RandomForestRegressor(
        n_estimators=100,
        max_depth=16,
        min_samples_split=5,
        n_jobs=-1,
        random_state=42
    )
    rf_model.fit(X_train_proc, y_train)
    rf_preds = rf_model.predict(X_test_proc)
    
    rf_metrics = {}
    for i, target in enumerate(target_columns):
        mae = mean_absolute_error(y_test[target], rf_preds[:, i])
        rmse = np.sqrt(mean_squared_error(y_test[target], rf_preds[:, i]))
        r2 = r2_score(y_test[target], rf_preds[:, i])
        rf_metrics[target] = {"mae": round(float(mae), 3), "rmse": round(float(rmse), 3), "r2": round(float(r2), 4)}
        print(f"Random Forest [{target}]: MAE={mae:.3f}, RMSE={rmse:.3f}, R²={r2:.4f}")
        
    models_evaluation["RandomForest"] = rf_metrics
    
    # 2. XGBoost Regressors (one for each target for optimal tuning)
    print("\n--- Training XGBoost Regressors ---")
    xgb_models = {}
    xgb_preds = np.zeros_like(rf_preds)
    xgb_metrics = {}
    
    for i, target in enumerate(target_columns):
        xgb_reg = xgb.XGBRegressor(
            n_estimators=150,
            max_depth=6,
            learning_rate=0.08,
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42,
            n_jobs=-1
        )
        xgb_reg.fit(X_train_proc, y_train[target])
        pred = xgb_reg.predict(X_test_proc)
        xgb_preds[:, i] = pred
        xgb_models[target] = xgb_reg
        
        mae = mean_absolute_error(y_test[target], pred)
        rmse = np.sqrt(mean_squared_error(y_test[target], pred))
        r2 = r2_score(y_test[target], pred)
        xgb_metrics[target] = {"mae": round(float(mae), 3), "rmse": round(float(rmse), 3), "r2": round(float(r2), 4)}
        print(f"XGBoost [{target}]: MAE={mae:.3f}, RMSE={rmse:.3f}, R²={r2:.4f}")
        
    models_evaluation["XGBoost"] = xgb_metrics
    
    # Average R2 comparison
    rf_avg_r2 = np.mean([rf_metrics[t]["r2"] for t in target_columns])
    xgb_avg_r2 = np.mean([xgb_metrics[t]["r2"] for t in target_columns])
    print(f"\nAverage R²: Random Forest = {rf_avg_r2:.4f}, XGBoost = {xgb_avg_r2:.4f}")
    
    # Save the best model architecture or pipeline
    best_model_name = "XGBoost" if xgb_avg_r2 >= rf_avg_r2 else "RandomForest"
    print(f"Selected Champion Model: {best_model_name}")
    
    # Save artifacts
    artifacts = {
        "preprocessor": preprocessor,
        "champion_name": best_model_name,
        "rf_model": rf_model,
        "xgb_models": xgb_models,
        "feature_columns": feature_columns,
        "target_columns": target_columns,
        "categorical_features": categorical_features,
        "numerical_features": numerical_features
    }
    
    model_file = os.path.join(models_dir, "traffic_model.joblib")
    joblib.dump(artifacts, model_file, compress=3)
    print(f"Trained model pipeline saved to: {model_file}")
    
    # Save metadata JSON for API and UI display
    metadata = {
        "model_version": "v1.4.0-hybrid-xgboost-rf",
        "trained_date": datetime.now().isoformat(),
        "total_training_samples": len(train_df),
        "total_test_samples": len(test_df),
        "champion_model": best_model_name,
        "targets": target_columns,
        "evaluation_metrics": models_evaluation,
        "corridors": df[["corridor_id", "road_name", "road_type", "road_capacity", "free_flow_speed"]].drop_duplicates().to_dict(orient="records"),
        "features": {
            "categorical": categorical_features,
            "numerical": numerical_features
        }
    }
    
    metadata_file = os.path.join(models_dir, "model_metadata.json")
    with open(metadata_file, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"Model metadata written to: {metadata_file}")
    
    return metadata

if __name__ == "__main__":
    from datetime import datetime
    train_and_evaluate()
