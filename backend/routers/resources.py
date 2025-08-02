from fastapi import APIRouter, HTTPException, Depends
from typing import List
import structlog

from ..models.schemas import CloudResource, ResourceSearchRequest
from ..services.aws_service import AWSService
from ..services.dashboard_service import DashboardService

logger = structlog.get_logger()
router = APIRouter()

def get_aws_service() -> AWSService:
    return AWSService()

def get_dashboard_service() -> DashboardService:
    return DashboardService()

@router.post("/search", response_model=List[CloudResource])
async def search_resources(
    request: ResourceSearchRequest,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Search resources across all cloud providers"""
    try:
        all_resources = []
        
        # If no specific providers requested, search all
        if not request.providers:
            request.providers = ["aws"]  # Add "gcp", "azure" when implemented
        
        # Search AWS resources
        if "aws" in request.providers:
            aws_resources = await aws_service.get_resources_by_tags(request.tags)
            all_resources.extend(aws_resources)
        
        # Search GCP resources
        if "gcp" in request.providers:
            # TODO: Implement GCP search
            pass
        
        # Search Azure resources
        if "azure" in request.providers:
            # TODO: Implement Azure search
            pass
        
        logger.info(f"Found {len(all_resources)} resources across providers")
        return all_resources
        
    except Exception as e:
        logger.error("Failed to search resources", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to search resources: {str(e)}")

@router.get("/", response_model=List[CloudResource])
async def get_all_resources(
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get all resources from all cloud providers"""
    try:
        all_resources = []
        
        # Get AWS resources
        aws_resources = await aws_service.get_resources_by_tags([])
        all_resources.extend(aws_resources)
        
        # Get GCP resources
        # TODO: Implement GCP resource fetching
        
        # Get Azure resources
        # TODO: Implement Azure resource fetching
        
        return all_resources
        
    except Exception as e:
        logger.error("Failed to fetch all resources", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch resources: {str(e)}")

@router.get("/by-provider/{provider}", response_model=List[CloudResource])
async def get_resources_by_provider(
    provider: str,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get resources from a specific cloud provider"""
    try:
        if provider.lower() == "aws":
            resources = await aws_service.get_resources_by_tags([])
            return resources
        elif provider.lower() == "gcp":
            # TODO: Implement GCP
            return []
        elif provider.lower() == "azure":
            # TODO: Implement Azure
            return []
        else:
            raise HTTPException(status_code=400, detail=f"Unknown provider: {provider}")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to fetch resources by provider", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch resources: {str(e)}")

@router.get("/types")
async def get_resource_types(
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get list of available resource types"""
    try:
        # This could be expanded to dynamically discover resource types
        resource_types = [
            "EC2 Instance",
            "RDS Instance", 
            "Lambda Function",
            "S3 Bucket",
            "EBS Volume",
            "Load Balancer",
            "VPC",
            "Security Group"
        ]
        
        return {"resource_types": resource_types}
        
    except Exception as e:
        logger.error("Failed to fetch resource types", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch resource types: {str(e)}")

@router.get("/statistics")
async def get_resource_statistics(
    dashboard_service: DashboardService = Depends(get_dashboard_service)
):
    """Get resource statistics across all providers"""
    try:
        distribution = await dashboard_service.get_resource_distribution()
        return distribution
        
    except Exception as e:
        logger.error("Failed to fetch resource statistics", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch statistics: {str(e)}")