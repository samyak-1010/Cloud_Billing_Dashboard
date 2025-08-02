from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
import structlog

from ..models.schemas import CIDRBlock
from ..services.external_service import ExternalService

logger = structlog.get_logger()
router = APIRouter()

def get_external_service() -> ExternalService:
    return ExternalService()

@router.get("/", response_model=List[CIDRBlock])
async def get_cidr_blocks(
    external_service: ExternalService = Depends(get_external_service)
):
    """Get all CIDR blocks from CIDR Tool"""
    try:
        cidr_blocks = await external_service.get_cidr_blocks()
        return cidr_blocks
    except Exception as e:
        logger.error("Failed to fetch CIDR blocks", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch CIDR blocks: {str(e)}")

@router.get("/provider/{provider}", response_model=List[CIDRBlock])
async def get_cidr_blocks_by_provider(
    provider: str,
    external_service: ExternalService = Depends(get_external_service)
):
    """Get CIDR blocks for a specific provider"""
    try:
        cidr_blocks = await external_service.get_cidr_blocks(provider=provider)
        return cidr_blocks
    except Exception as e:
        logger.error("Failed to fetch CIDR blocks by provider", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch CIDR blocks: {str(e)}")

@router.get("/health")
async def cidr_tool_health(
    external_service: ExternalService = Depends(get_external_service)
):
    """Check CIDR Tool health"""
    try:
        health = await external_service.check_cidr_tool_health()
        return health
    except Exception as e:
        logger.error("CIDR Tool health check failed", error=str(e))
        raise HTTPException(status_code=503, detail=f"Health check failed: {str(e)}")