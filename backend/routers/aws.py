from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
import boto3
from botocore.exceptions import ClientError, BotoCoreError
import structlog
from datetime import datetime, timedelta

from ..models.schemas import (
    CloudResource, Tag, AWSResource, AWSCostRequest, 
    CostData, ResourceSearchRequest, TagsResponse
)
from ..core.config import settings
from ..services.aws_service import AWSService

logger = structlog.get_logger()
router = APIRouter()

def get_aws_service() -> AWSService:
    return AWSService()

@router.get("/tags", response_model=TagsResponse)
async def get_aws_tags(aws_service: AWSService = Depends(get_aws_service)):
    """Fetch all available tags from AWS resources"""
    try:
        tags = await aws_service.get_all_tags()
        return TagsResponse(tags=tags)
    except Exception as e:
        logger.error("Failed to fetch AWS tags", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS tags: {str(e)}")

@router.post("/resources", response_model=List[CloudResource])
async def get_aws_resources(
    request: ResourceSearchRequest,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Fetch AWS resources based on tags and filters"""
    try:
        resources = await aws_service.get_resources_by_tags(request.tags)
        return resources
    except Exception as e:
        logger.error("Failed to fetch AWS resources", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS resources: {str(e)}")

@router.get("/ec2/instances", response_model=List[AWSResource])
async def get_ec2_instances(
    tags: Optional[str] = None,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Fetch EC2 instances with optional tag filtering"""
    try:
        tag_filters = []
        if tags:
            # Parse tags from query parameter (format: key1:value1,key2:value2)
            for tag_pair in tags.split(','):
                if ':' in tag_pair:
                    key, value = tag_pair.split(':', 1)
                    tag_filters.append(Tag(key=key.strip(), value=value.strip()))
        
        instances = await aws_service.get_ec2_instances(tag_filters)
        return instances
    except Exception as e:
        logger.error("Failed to fetch EC2 instances", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch EC2 instances: {str(e)}")

@router.post("/costs", response_model=dict)
async def get_aws_costs(
    request: AWSCostRequest,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Fetch cost data for AWS resources"""
    try:
        costs = await aws_service.get_resource_costs(
            resource_ids=request.resource_ids,
            start_date=request.start_date,
            end_date=request.end_date,
            granularity=request.granularity
        )
        return costs
    except Exception as e:
        logger.error("Failed to fetch AWS costs", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS costs: {str(e)}")

@router.get("/cost-analysis")
async def get_cost_analysis(
    days: int = 30,
    aws_service: AWSService = Depends(get_aws_service)
):
    """Get AWS cost analysis for the specified period"""
    try:
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        analysis = await aws_service.get_cost_analysis(
            start_date=start_date.strftime('%Y-%m-%d'),
            end_date=end_date.strftime('%Y-%m-%d')
        )
        return analysis
    except Exception as e:
        logger.error("Failed to fetch AWS cost analysis", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS cost analysis: {str(e)}")

@router.get("/regions")
async def get_aws_regions(aws_service: AWSService = Depends(get_aws_service)):
    """Get list of available AWS regions"""
    try:
        regions = await aws_service.get_regions()
        return {"regions": regions}
    except Exception as e:
        logger.error("Failed to fetch AWS regions", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS regions: {str(e)}")

@router.get("/services")
async def get_aws_services(aws_service: AWSService = Depends(get_aws_service)):
    """Get list of AWS services with resources"""
    try:
        services = await aws_service.get_services()
        return {"services": services}
    except Exception as e:
        logger.error("Failed to fetch AWS services", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to fetch AWS services: {str(e)}")

@router.get("/health")
async def aws_health_check(aws_service: AWSService = Depends(get_aws_service)):
    """Check AWS service connectivity"""
    try:
        health = await aws_service.health_check()
        return health
    except Exception as e:
        logger.error("AWS health check failed", error=str(e))
        raise HTTPException(status_code=503, detail=f"AWS service unavailable: {str(e)}")