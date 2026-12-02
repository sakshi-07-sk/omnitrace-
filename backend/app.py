from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.api import auth, transactions, models_api, explain, investigation
from backend.utils.helpers import init_db, logger

app = FastAPI(
    title="OmniTrace Fraud Detection & Intelligence API",
    description="Real-time financial fraud risk scoring, neural networks, and SHAP explainability insights.",
    version="1.0.0"
)

# Configure CORS for React/Vite local frontend and Firebase Hosting
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PrivateNetworkMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        if scope.get("method") == "OPTIONS" and headers.get(b"access-control-request-private-network") == b"true":
            origin = headers.get(b"origin", b"*")
            req_headers = headers.get(b"access-control-request-headers", b"*")
            await send({
                "type": "http.response.start",
                "status": 204,
                "headers": [
                    (b"access-control-allow-origin", origin),
                    (b"access-control-allow-methods", b"GET, POST, PUT, DELETE, OPTIONS"),
                    (b"access-control-allow-headers", req_headers),
                    (b"access-control-allow-private-network", b"true"),
                ],
            })
            await send({"type": "http.response.body", "body": b""})
            return

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                hdrs = list(message.get("headers", []))
                hdrs.append((b"access-control-allow-private-network", b"true"))
                message["headers"] = hdrs
            await send(message)

        await self.app(scope, receive, send_wrapper)

app.add_middleware(PrivateNetworkMiddleware)

# Include Routers
app.include_router(auth.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(models_api.router, prefix="/api")
app.include_router(explain.router, prefix="/api")
app.include_router(investigation.router, prefix="/api")

@app.on_event("startup")
def startup_event():
    logger.info("OmniTrace FastAPI Server Starting Up...")
    init_db()

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

@app.get("/api/healthz")
def health_check():
    return {
        "status": "healthy",
        "service": "OmniTrace Engine",
        "version": "1.0.0"
    }

# Serve integrated React frontend build if present
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.isdir(FRONTEND_DIST):
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="API endpoint not found")
        candidate = os.path.join(FRONTEND_DIST, full_path)
        if full_path and os.path.isfile(candidate):
            return FileResponse(candidate)
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app:app", host="0.0.0.0", port=8000, reload=True)
