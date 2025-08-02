from typing import List, Dict, Any
import structlog
from datetime import datetime, timedelta
import asyncio

from ..models.schemas import DashboardStats, CloudResource, Tag
from ..services.aws_service import AWSService
from ..services.external_service import ExternalService
from ..core.config import settings

logger = structlog.get_logger()

class DashboardService:
    def __init__(self):
        self.aws_service = AWSService()
        self.external_service = ExternalService()

    async def get_combined_stats(self) -> DashboardStats:
        """Get combined statistics from all cloud providers"""
        try:
            # Run all provider queries in parallel
            aws_resources_task = self.aws_service.get_resources_by_tags([])
            # gcp_resources_task = self.gcp_service.get_resources_by_tags([])
            # azure_resources_task = self.azure_service.get_resources_by_tags([])
            
            # Wait for all tasks to complete
            aws_resources = await aws_resources_task
            # gcp_resources = await gcp_resources_task
            # azure_resources = await azure_resources_task
            
            # For now, using only AWS data
            all_resources = aws_resources
            gcp_resources = []
            azure_resources = []
            
            # Calculate statistics
            total_resources = len(all_resources)
            
            resources_by_provider = {
                "aws": len(aws_resources),
                "gcp": len(gcp_resources),
                "azure": len(azure_resources)
            }
            
            # Calculate total cost (mock data for now)
            total_cost = self._calculate_mock_cost(all_resources)
            
            # Generate cost trend data
            cost_trend = await self._generate_cost_trend()
            
            return DashboardStats(
                total_resources=total_resources,
                total_cost=total_cost,
                resources_by_provider=resources_by_provider,
                cost_trend=cost_trend
            )
            
        except Exception as e:
            logger.error("Failed to get combined stats", error=str(e))
            # Return empty stats on error
            return DashboardStats(
                total_resources=0,
                total_cost=0.0,
                resources_by_provider={"aws": 0, "gcp": 0, "azure": 0},
                cost_trend=[]
            )

    async def get_summary(self) -> Dict[str, Any]:
        """Get dashboard summary with key metrics"""
        try:
            stats = await self.get_combined_stats()
            
            # Add additional summary information
            summary = {
                "total_resources": stats.total_resources,
                "total_cost": stats.total_cost,
                "providers": {
                    "aws": {
                        "resources": stats.resources_by_provider["aws"],
                        "status": "connected"
                    },
                    "gcp": {
                        "resources": stats.resources_by_provider["gcp"],
                        "status": "not_configured"
                    },
                    "azure": {
                        "resources": stats.resources_by_provider["azure"],
                        "status": "not_configured"
                    }
                },
                "last_updated": datetime.now().isoformat(),
                "cost_trend_direction": self._analyze_cost_trend(stats.cost_trend)
            }
            
            return summary
            
        except Exception as e:
            logger.error("Failed to get dashboard summary", error=str(e))
            return {}

    async def get_cost_trends(self, days: int = 30) -> Dict[str, Any]:
        """Get cost trends for the specified period"""
        try:
            # Get AWS cost analysis
            aws_analysis = await self.aws_service.get_cost_analysis(
                start_date=(datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d'),
                end_date=datetime.now().strftime('%Y-%m-%d')
            )
            
            return {
                "aws": aws_analysis,
                "gcp": {"daily_costs": [], "service_breakdown": {}, "total_cost": 0},
                "azure": {"daily_costs": [], "service_breakdown": {}, "total_cost": 0},
                "combined": self._combine_cost_trends(aws_analysis)
            }
            
        except Exception as e:
            logger.error("Failed to get cost trends", error=str(e))
            return {}

    async def get_resource_distribution(self) -> Dict[str, Any]:
        """Get resource distribution across providers and types"""
        try:
            aws_resources = await self.aws_service.get_resources_by_tags([])
            
            # Analyze resource types
            resource_types = {}
            for resource in aws_resources:
                resource_type = resource.type
                if resource_type not in resource_types:
                    resource_types[resource_type] = 0
                resource_types[resource_type] += 1
            
            # Analyze regions
            regions = {}
            for resource in aws_resources:
                region = resource.region
                if region not in regions:
                    regions[region] = 0
                regions[region] += 1
            
            return {
                "by_provider": {
                    "aws": len(aws_resources),
                    "gcp": 0,
                    "azure": 0
                },
                "by_type": resource_types,
                "by_region": regions,
                "total": len(aws_resources)
            }
            
        except Exception as e:
            logger.error("Failed to get resource distribution", error=str(e))
            return {}

    async def health_check_all(self) -> Dict[str, Any]:
        """Check health of all integrated services"""
        try:
            # Run health checks in parallel
            aws_health_task = self.aws_service.health_check()
            server_inventory_task = self.external_service.check_server_inventory_health()
            cidr_tool_task = self.external_service.check_cidr_tool_health()
            
            aws_health = await aws_health_task
            server_inventory_health = await server_inventory_task
            cidr_tool_health = await cidr_tool_task
            
            return {
                "services": {
                    "aws": aws_health,
                    "gcp": {"status": "not_configured", "message": "GCP not configured"},
                    "azure": {"status": "not_configured", "message": "Azure not configured"},
                    "server_inventory": server_inventory_health,
                    "cidr_tool": cidr_tool_health
                },
                "overall_status": "healthy" if all([
                    aws_health.get("status") == "healthy",
                    server_inventory_health.get("status") == "healthy",
                    cidr_tool_health.get("status") == "healthy"
                ]) else "degraded",
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error("Failed to check health of all services", error=str(e))
            return {
                "services": {},
                "overall_status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

    def _calculate_mock_cost(self, resources: List[CloudResource]) -> float:
        """Calculate mock cost for resources (replace with real cost calculation)"""
        # Mock calculation - replace with actual cost API calls
        base_cost_per_resource = 50.0  # $50 per resource per month
        return len(resources) * base_cost_per_resource

    async def _generate_cost_trend(self) -> List[Dict[str, Any]]:
        """Generate mock cost trend data"""
        # Generate 7 days of mock cost data
        trend_data = []
        base_date = datetime.now() - timedelta(days=7)
        
        for i in range(7):
            date = base_date + timedelta(days=i)
            # Mock varying costs
            amount = 1200 + (i * 50) + ((-1) ** i * 100)  # Some variation
            
            trend_data.append({
                "date": date.strftime('%Y-%m-%d'),
                "amount": amount
            })
        
        return trend_data

    def _analyze_cost_trend(self, cost_trend: List[Dict[str, Any]]) -> str:
        """Analyze cost trend direction"""
        if len(cost_trend) < 2:
            return "stable"
        
        first_amount = cost_trend[0].get("amount", 0)
        last_amount = cost_trend[-1].get("amount", 0)
        
        if last_amount > first_amount * 1.05:
            return "increasing"
        elif last_amount < first_amount * 0.95:
            return "decreasing"
        else:
            return "stable"

    def _combine_cost_trends(self, aws_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Combine cost trends from all providers"""
        # For now, just return AWS data
        # In the future, combine with GCP and Azure data
        return aws_analysis