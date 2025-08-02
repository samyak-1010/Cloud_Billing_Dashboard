from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional, Dict, Any
import structlog

from ..models.schemas import ServerInventoryItem
from ..services.external_service import ExternalService

logger = structlog.get_logger()
router = APIRouter()

def get_external_service() -> ExternalService:
    return ExternalService()

@router.get("/", response_model=List[ServerInventoryItem])
async def get_servers(
    external_service: ExternalService = Depends(get_external_service)
):
    """Get all servers from Server Inventory Tool"""
    try:
        servers = await external_service.get_server_inventory()
        return servers
    except Exception as e:
        logger.error("Failed to fetch servers", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch servers: {str(e)}")

@router.post("/search", response_model=List[ServerInventoryItem])
async def search_servers(
    filters: Dict[str, Any],
    external_service: ExternalService = Depends(get_external_service)
):
    """Search servers with filters"""
    try:
        servers = await external_service.get_server_inventory(filters)
        return servers
    except Exception as e:
        logger.error("Failed to search servers", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to search servers: {str(e)}")

@router.get("/health")
async def server_inventory_health(
    external_service: ExternalService = Depends(get_external_service)
):
    """Check Server Inventory Tool health"""
    try:
        health = await external_service.check_server_inventory_health()
        return health
    except Exception as e:
        logger.error("Server Inventory health check failed", error=str(e))
        raise HTTPException(status_code=503, detail=f"Health check failed: {str(e)}")