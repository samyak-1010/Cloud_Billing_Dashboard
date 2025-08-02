from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Union
from datetime import datetime
from enum import Enum

class CloudProvider(str, Enum):
    AWS = "aws"
    GCP = "gcp"
    AZURE = "azure"

class ResourceStatus(str, Enum):
    RUNNING = "running"
    STOPPED = "stopped"
    TERMINATED = "terminated"
    PENDING = "pending"

class Tag(BaseModel):
    key: str
    value: str

class CostData(BaseModel):
    amount: float
    currency: str = "USD"
    period: str = "monthly"
    last_updated: datetime

class CloudResource(BaseModel):
    id: str
    name: str
    type: str
    provider: CloudProvider
    region: str
    tags: List[Tag] = []
    status: ResourceStatus
    created_at: datetime
    cost: Optional[CostData] = None

class SearchFilters(BaseModel):
    tags: List[Tag] = []
    providers: List[CloudProvider] = []
    resource_types: List[str] = []
    date_range: Optional[Dict[str, str]] = None

class DashboardStats(BaseModel):
    total_resources: int
    total_cost: float
    resources_by_provider: Dict[str, int]
    cost_trend: List[Dict[str, Union[str, float]]]

class ServerInventoryItem(BaseModel):
    id: str
    hostname: str
    ip_address: str
    os: str
    cpu: str
    memory: str
    storage: str
    environment: str
    owner: str
    status: str

class CIDRBlock(BaseModel):
    id: str
    cidr: str
    description: str
    vpc_id: Optional[str] = None
    provider: CloudProvider
    region: str
    allocation: int
    used: int
    available: int

# AWS specific models
class AWSResource(CloudResource):
    instance_id: Optional[str] = None
    instance_type: Optional[str] = None
    vpc_id: Optional[str] = None
    subnet_id: Optional[str] = None
    security_groups: List[str] = []

class AWSCostRequest(BaseModel):
    resource_ids: List[str]
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    granularity: str = "MONTHLY"

# GCP specific models
class GCPResource(CloudResource):
    project_id: str
    zone: Optional[str] = None
    machine_type: Optional[str] = None

class GCPProject(BaseModel):
    project_id: str
    name: str
    project_number: str
    lifecycle_state: str

# Azure specific models
class AzureResource(CloudResource):
    subscription_id: str
    resource_group: str
    location: str

class AzureSubscription(BaseModel):
    subscription_id: str
    display_name: str
    state: str

# Request/Response models
class ResourceSearchRequest(BaseModel):
    tags: List[Tag] = []
    providers: List[str] = []
    resource_types: List[str] = []

class TagsResponse(BaseModel):
    tags: List[Tag]

class ErrorResponse(BaseModel):
    error: str
    message: str
    status_code: int

class SuccessResponse(BaseModel):
    message: str
    data: Optional[Any] = None