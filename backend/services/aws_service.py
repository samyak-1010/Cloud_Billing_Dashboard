import boto3
from botocore.exceptions import ClientError, BotoCoreError
from typing import List, Optional, Dict, Any
import structlog
from datetime import datetime
import asyncio

from ..models.schemas import CloudResource, Tag, AWSResource, CostData, CloudProvider, ResourceStatus
from ..core.config import settings

logger = structlog.get_logger()

class AWSService:
    def __init__(self):
        self.session = self._create_session()
        self.ec2_client = None
        self.ce_client = None  # Cost Explorer
        self.rg_client = None  # Resource Groups Tagging API
        
    def _create_session(self):
        """Create AWS session with proper credentials"""
        try:
            if settings.aws_profile:
                session = boto3.Session(profile_name=settings.aws_profile)
            elif settings.aws_access_key_id and settings.aws_secret_access_key:
                session = boto3.Session(
                    aws_access_key_id=settings.aws_access_key_id,
                    aws_secret_access_key=settings.aws_secret_access_key,
                    region_name=settings.aws_region
                )
            else:
                # Use default credentials (IAM role, environment variables, etc.)
                session = boto3.Session(region_name=settings.aws_region)
            
            logger.info("AWS session created successfully")
            return session
        except Exception as e:
            logger.error("Failed to create AWS session", error=str(e))
            raise

    def _get_ec2_client(self):
        """Get EC2 client"""
        if not self.ec2_client:
            self.ec2_client = self.session.client('ec2')
        return self.ec2_client
    
    def _get_ce_client(self):
        """Get Cost Explorer client"""
        if not self.ce_client:
            self.ce_client = self.session.client('ce', region_name='us-east-1')  # CE is only in us-east-1
        return self.ce_client
    
    def _get_rg_client(self):
        """Get Resource Groups Tagging API client"""
        if not self.rg_client:
            self.rg_client = self.session.client('resourcegroupstaggingapi')
        return self.rg_client

    async def health_check(self) -> Dict[str, Any]:
        """Check AWS service connectivity"""
        try:
            ec2 = self._get_ec2_client()
            # Simple call to verify credentials and connectivity
            response = ec2.describe_regions(MaxResults=1)
            
            return {
                "status": "healthy",
                "message": "AWS connection successful",
                "region": settings.aws_region,
                "available_regions": len(response.get('Regions', []))
            }
        except Exception as e:
            logger.error("AWS health check failed", error=str(e))
            return {
                "status": "unhealthy",
                "message": f"AWS connection failed: {str(e)}"
            }

    async def get_all_tags(self) -> List[Tag]:
        """Fetch all available tags from AWS resources"""
        try:
            rg_client = self._get_rg_client()
            
            # Get all resource ARNs with their tags
            paginator = rg_client.get_paginator('get_resources')
            page_iterator = paginator.paginate()
            
            unique_tags = set()
            
            for page in page_iterator:
                for resource in page.get('ResourceTagMappingList', []):
                    for tag in resource.get('Tags', []):
                        unique_tags.add((tag['Key'], tag['Value']))
            
            # Convert to Tag objects
            tags = [Tag(key=key, value=value) for key, value in unique_tags]
            
            logger.info(f"Found {len(tags)} unique tags in AWS")
            return tags
            
        except Exception as e:
            logger.error("Failed to fetch AWS tags", error=str(e))
            # Return empty list if tags can't be fetched
            return []

    async def get_resources_by_tags(self, tags: List[Tag]) -> List[CloudResource]:
        """Fetch AWS resources based on tags"""
        try:
            resources = []
            
            # Get EC2 instances
            ec2_instances = await self.get_ec2_instances(tags)
            resources.extend(ec2_instances)
            
            # Add other AWS services here (RDS, Lambda, etc.)
            # rds_instances = await self.get_rds_instances(tags)
            # resources.extend(rds_instances)
            
            logger.info(f"Found {len(resources)} AWS resources matching tags")
            return resources
            
        except Exception as e:
            logger.error("Failed to fetch AWS resources by tags", error=str(e))
            return []

    async def get_ec2_instances(self, tags: List[Tag] = None) -> List[AWSResource]:
        """Fetch EC2 instances with optional tag filtering"""
        try:
            ec2_client = self._get_ec2_client()
            
            # Build filters based on tags
            filters = []
            if tags:
                for tag in tags:
                    filters.append({
                        'Name': f'tag:{tag.key}',
                        'Values': [tag.value]
                    })
            
            # Fetch instances
            response = ec2_client.describe_instances(Filters=filters)
            
            instances = []
            for reservation in response['Reservations']:
                for instance in reservation['Instances']:
                    # Convert instance to our resource model
                    resource = await self._convert_ec2_instance(instance)
                    instances.append(resource)
            
            logger.info(f"Found {len(instances)} EC2 instances")
            return instances
            
        except Exception as e:
            logger.error("Failed to fetch EC2 instances", error=str(e))
            return []

    async def _convert_ec2_instance(self, instance: Dict[str, Any]) -> AWSResource:
        """Convert AWS EC2 instance to our resource model"""
        # Extract tags
        tags = []
        for tag in instance.get('Tags', []):
            tags.append(Tag(key=tag['Key'], value=tag['Value']))
        
        # Get instance name from tags
        name = next((tag.value for tag in tags if tag.key == 'Name'), instance['InstanceId'])
        
        # Map AWS state to our status
        aws_state = instance['State']['Name']
        status_mapping = {
            'running': ResourceStatus.RUNNING,
            'stopped': ResourceStatus.STOPPED,
            'terminated': ResourceStatus.TERMINATED,
            'pending': ResourceStatus.PENDING,
            'stopping': ResourceStatus.STOPPED,
            'shutting-down': ResourceStatus.TERMINATED
        }
        status = status_mapping.get(aws_state, ResourceStatus.PENDING)
        
        # Get security groups
        security_groups = [sg['GroupId'] for sg in instance.get('SecurityGroups', [])]
        
        return AWSResource(
            id=instance['InstanceId'],
            name=name,
            type='EC2 Instance',
            provider=CloudProvider.AWS,
            region=instance['Placement']['AvailabilityZone'][:-1],  # Remove AZ letter
            tags=tags,
            status=status,
            created_at=instance['LaunchTime'],
            instance_id=instance['InstanceId'],
            instance_type=instance['InstanceType'],
            vpc_id=instance.get('VpcId'),
            subnet_id=instance.get('SubnetId'),
            security_groups=security_groups
        )

    async def get_resource_costs(
        self, 
        resource_ids: List[str], 
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
        granularity: str = "MONTHLY"
    ) -> Dict[str, Any]:
        """Fetch cost data for specific AWS resources"""
        try:
            ce_client = self._get_ce_client()
            
            # Set default date range if not provided
            if not end_date:
                end_date = datetime.now().strftime('%Y-%m-%d')
            if not start_date:
                start_date = (datetime.now().replace(day=1)).strftime('%Y-%m-%d')
            
            # Build dimension filters for resource IDs
            dimension_key = "RESOURCE_ID"
            
            response = ce_client.get_cost_and_usage(
                TimePeriod={
                    'Start': start_date,
                    'End': end_date
                },
                Granularity=granularity,
                Metrics=['BlendedCost', 'UnblendedCost'],
                GroupBy=[
                    {
                        'Type': 'DIMENSION',
                        'Key': dimension_key
                    }
                ],
                Filter={
                    'Dimensions': {
                        'Key': dimension_key,
                        'Values': resource_ids
                    }
                }
            )
            
            return {
                "costs": response.get('ResultsByTime', []),
                "total": sum([
                    float(result['Total'].get('BlendedCost', {}).get('Amount', 0))
                    for result in response.get('ResultsByTime', [])
                ])
            }
            
        except Exception as e:
            logger.error("Failed to fetch AWS costs", error=str(e))
            return {"costs": [], "total": 0}

    async def get_cost_analysis(self, start_date: str, end_date: str) -> Dict[str, Any]:
        """Get comprehensive cost analysis for AWS"""
        try:
            ce_client = self._get_ce_client()
            
            # Get overall costs
            response = ce_client.get_cost_and_usage(
                TimePeriod={
                    'Start': start_date,
                    'End': end_date
                },
                Granularity='DAILY',
                Metrics=['BlendedCost'],
                GroupBy=[
                    {
                        'Type': 'DIMENSION',
                        'Key': 'SERVICE'
                    }
                ]
            )
            
            # Process the response
            daily_costs = []
            service_costs = {}
            
            for result in response.get('ResultsByTime', []):
                date = result['TimePeriod']['Start']
                total_amount = 0
                
                for group in result.get('Groups', []):
                    service = group['Keys'][0]
                    amount = float(group['Metrics']['BlendedCost']['Amount'])
                    total_amount += amount
                    
                    if service not in service_costs:
                        service_costs[service] = 0
                    service_costs[service] += amount
                
                daily_costs.append({
                    'date': date,
                    'amount': total_amount
                })
            
            return {
                "daily_costs": daily_costs,
                "service_breakdown": service_costs,
                "total_cost": sum(cost['amount'] for cost in daily_costs)
            }
            
        except Exception as e:
            logger.error("Failed to get AWS cost analysis", error=str(e))
            return {"daily_costs": [], "service_breakdown": {}, "total_cost": 0}

    async def get_regions(self) -> List[str]:
        """Get list of available AWS regions"""
        try:
            ec2_client = self._get_ec2_client()
            response = ec2_client.describe_regions()
            
            regions = [region['RegionName'] for region in response['Regions']]
            return sorted(regions)
            
        except Exception as e:
            logger.error("Failed to fetch AWS regions", error=str(e))
            return []

    async def get_services(self) -> List[str]:
        """Get list of AWS services that have resources"""
        # This could be expanded to dynamically discover services
        # For now, return a static list of commonly used services
        return [
            "EC2",
            "RDS", 
            "Lambda",
            "S3",
            "EBS",
            "ELB",
            "CloudWatch",
            "IAM",
            "VPC",
            "Route53"
        ]