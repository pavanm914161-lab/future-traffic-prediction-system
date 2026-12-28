"""
Future Traffic Prediction and Congestion Analysis System - Main Server
Binds to PORT (default 8080) and serves both the REST API and the React frontend.
"""
import os
import sys

# Ensure backend directory is in python module search path
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

import uvicorn
from app.main import app

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    host = "0.0.0.0" if os.environ.get("K_SERVICE") else "127.0.0.1"
    print(f"Starting Future Traffic Prediction server on http://localhost:{port}")
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
