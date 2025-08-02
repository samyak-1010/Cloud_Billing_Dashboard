from fastapi import APIRouter, HTTPException
import structlog

logger = structlog.get_logger()
router = APIRouter()

@router.get("/health")
async def gcp_health_check():
    """GCP health check placeholder"""
    return {
        "status": "not_implemented",
        "message": "GCP integration not yet implemented"
    }

@router.get("/projects")
async def get_gcp_projects():
    """Get GCP projects placeholder"""
    return {
        "projects": [],
        "message": "GCP project listing not yet implemented"
    }

@router.post("/resources")
async def get_gcp_resources():
    """Get GCP resources placeholder"""
    return {
        "resources": [],
        "message": "GCP resource fetching not yet implemented"
    }