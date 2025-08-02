from pydantic_settings import BaseSettings
from typing import Optional
import os
from pathlib import Path

class Settings(BaseSettings):
    # Application settings
    app_name: str = "Cloud Resources Dashboard"
    debug: bool = False
    api_prefix: str = "/api"
    
    # Database settings
    database_url: Optional[str] = None
    
    # AWS settings
    aws_access_key_id: Optional[str] = None
    aws_secret_access_key: Optional[str] = None
    aws_region: str = "us-east-1"
    aws_profile: Optional[str] = None
    
    # GCP settings
    gcp_project_id: Optional[str] = None
    gcp_credentials_path: Optional[str] = None
    gcp_service_account_key: Optional[str] = None
    
    # Azure settings
    azure_subscription_id: Optional[str] = None
    azure_tenant_id: Optional[str] = None
    azure_client_id: Optional[str] = None
    azure_client_secret: Optional[str] = None
    
    # External tools settings
    server_inventory_url: str = "https://serverinventory.fractal.ai"
    server_inventory_api_key: Optional[str] = None
    
    cidr_tool_url: str = "https://cidr-management-uat.fractal.ai"
    cidr_tool_api_key: Optional[str] = None
    
    # Security settings
    secret_key: str = "your-secret-key-here"
    access_token_expire_minutes: int = 30
    
    # Redis settings (for caching)
    redis_url: str = "redis://localhost:6379"
    cache_ttl: int = 300  # 5 minutes
    
    # Logging settings
    log_level: str = "INFO"
    log_format: str = "json"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()