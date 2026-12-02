"""Unified OmniTrace Full-Stack Launcher.

Starts the integrated FastAPI backend + built React frontend on http://127.0.0.1:8000.
"""
import uvicorn

if __name__ == "__main__":
    print("Starting OmniTrace Full-Stack Server at http://127.0.0.1:8000 ...")
    uvicorn.run("backend.app:app", host="0.0.0.0", port=8000, reload=False)
