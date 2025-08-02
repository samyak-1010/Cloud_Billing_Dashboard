from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional, Dict, Any
import structlog
from datetime import datetime, timedelta

from ..services.aws_service import AWSService
from ..services.dashboard_service import DashboardService

logger = structlog.get_logger()
router = APIRouter()

def get_aws_service() -> AWSService:
    return AWSService()

def get_dashboard_service() -> DashboardService:
    return DashboardService()

@router.post("/analysis")
async def get_cost_analysis(
    filters: Dict[str, Any],
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get cost analysis with filters"""
    try:
        # Extract date range from filters
        start_date = filters.get('start_date', (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d'))
        end_date = filters.get('end_date', datetime.now().strftime('%Y-%m-%d'))
        
        analysis = await aws_service.get_cost_analysis(start_date, end_date)
        return analysis
        
    except Exception as e:
        logger.error("Failed to get cost analysis", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get cost analysis: {str(e)}")

@router.get("/trends")
async def get_cost_trends(
    period: str = Query("30d", description="Time period (7d, 30d, 90d, 1y)"),
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get cost trends for specified period"""
    try:
        # Parse period
        period_map = {
            "7d": 7,
            "30d": 30,
            "90d": 90,
            "1y": 365
        }
        
        days = period_map.get(period, 30)
        trends = await dashboard_service.get_cost_trends(days)
        return trends
        
    except Exception as e:
        logger.error("Failed to get cost trends", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get cost trends: {str(e)}")

@router.get("/breakdown/{provider}")
async def get_cost_breakdown(
    provider: str,
    days: int = Query(30, description="Number of days to analyze"),
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get cost breakdown for a specific provider"""
    try:
        if provider.lower() == "aws":
            start_date = (datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d')
            end_date = datetime.now().strftime('%Y-%m-%d')
            
            breakdown = await aws_service.get_cost_analysis(start_date, end_date)
            return breakdown
        else:
            # TODO: Implement for other providers
            return {
                "daily_costs": [],
                "service_breakdown": {},
                "total_cost": 0,
                "message": f"{provider.upper()} cost analysis not yet implemented"
            }
            
    except Exception as e:
        logger.error("Failed to get cost breakdown", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get cost breakdown: {str(e)}")

@router.get("/optimization")
async def get_cost_optimization_recommendations():
    """Get cost optimization recommendations"""
    try:
        # Mock recommendations for now
        recommendations = [
            {
                "type": "Underutilized Resources",
                "description": "5 EC2 instances with <10% CPU utilization",
                "potential_savings": 580,
                "priority": "high"
            },
            {
                "type": "Reserved Instance Opportunities", 
                "description": "Convert 8 on-demand instances to reserved",
                "potential_savings": 1200,
                "priority": "medium"
            },
            {
                "type": "Unused Storage",
                "description": "12 unattached EBS volumes",
                "potential_savings": 240,
                "priority": "low"
            }
        ]
        
        return {
            "recommendations": recommendations,
            "total_potential_savings": sum(r["potential_savings"] for r in recommendations)
        }
        
    except Exception as e:
        logger.error("Failed to get optimization recommendations", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get recommendations: {str(e)}")