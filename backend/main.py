from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import structlog
from contextlib import asynccontextmanager
import uvicorn

from .routers import dashboard, aws, gcp, azure, resources, server_inventory, cidr, costs
from .core.config import settings
from .core.logging import setup_logging
from .core.exceptions import setup_exception_handlers

# Setup structured logging
setup_logging()
logger = structlog.get_logger()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Cloud Resources Dashboard API")
    yield
    # Shutdown
    logger.info("Shutting down Cloud Resources Dashboard API")

app = FastAPI(
    title="Cloud Resources Dashboard API",
    description="API for managing cloud resources across AWS, GCP, and Azure",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup exception handlers
setup_exception_handlers(app)

# Include routers
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(resources.router, prefix="/api/resources", tags=["resources"])
app.include_router(aws.router, prefix="/api/aws", tags=["aws"])
app.include_router(gcp.router, prefix="/api/gcp", tags=["gcp"])
app.include_router(azure.router, prefix="/api/azure", tags=["azure"])
app.include_router(server_inventory.router, prefix="/api/server-inventory", tags=["server-inventory"])
app.include_router(cidr.router, prefix="/api/cidr", tags=["cidr"])
app.include_router(costs.router, prefix="/api/costs", tags=["costs"])

@app.get("/")
async def root():
    return {"message": "Cloud Resources Dashboard API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "API is running"}

if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )