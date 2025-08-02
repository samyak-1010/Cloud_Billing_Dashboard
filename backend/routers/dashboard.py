from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any
import structlog
from datetime import datetime, timedelta

from ..models.schemas import DashboardStats
from ..services.aws_service import AWSService
from ..services.dashboard_service import DashboardService

logger = structlog.get_logger()
router = APIRouter()

def get_dashboard_service() -> DashboardService:
    return DashboardService()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get comprehensive dashboard statistics from all cloud providers"""
    try:
        stats = await dashboard_service.get_combined_stats()
        return stats
    except Exception as e:
        logger.error("Failed to fetch dashboard stats", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard stats: {str(e)}")

@router.get("/summary")
async def get_dashboard_summary(
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get dashboard summary with key metrics"""
    try:
        summary = await dashboard_service.get_summary()
        return summary
    except Exception as e:
        logger.error("Failed to fetch dashboard summary", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard summary: {str(e)}")

@router.get("/cost-trends")
async def get_cost_trends(
    days: int = 30,
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get cost trends across all providers"""
    try:
        trends = await dashboard_service.get_cost_trends(days)
        return trends
    except Exception as e:
        logger.error("Failed to fetch cost trends", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch cost trends: {str(e)}")

@router.get("/resource-distribution")
async def get_resource_distribution(
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get resource distribution across providers and types"""
    try:
        distribution = await dashboard_service.get_resource_distribution()
        return distribution
    except Exception as e:
        logger.error("Failed to fetch resource distribution", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch resource distribution: {str(e)}")

@router.get("/health")
async def dashboard_health_check(
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Check health of all integrated services"""
    try:
        health = await dashboard_service.health_check_all()
        return health
    except Exception as e:
        logger.error("Dashboard health check failed", error=str(e))
        raise HTTPException(status_code=500, detail=f"Dashboard health check failed: {str(e)}")