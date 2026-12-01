"""Main FastAPI application factory and configuration."""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import api_router
from app.core.config import ALLOWED_ORIGINS
from app.services.model_loader import model_loader

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("forensics_api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Application starting up: Initializing model...")
    model_loader.load()
    yield
    logger.info("Application shutting down.")


def create_application() -> FastAPI:
    app = FastAPI(
        title="Deepfake & Synthetic Image Forensics API",
        description="Production API detecting REAL, TAMPERED, and SYNTHETIC images using EfficientNetV2-B2.",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    app.include_router(api_router)

    @app.get("/", tags=["Root"])
    def root():
        return {
            "name": "Deepfake Image Forensics API",
            "version": "1.0.0",
            "documentation": "/docs",
            "health": "/api/v1/health",
        }

    return app


app = create_application()
