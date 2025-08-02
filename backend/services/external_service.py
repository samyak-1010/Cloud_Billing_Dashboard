import httpx
from typing import List, Dict, Any, Optional
import structlog
from datetime import datetime

from ..models.schemas import ServerInventoryItem, CIDRBlock, CloudProvider
from ..core.config import settings

logger = structlog.get_logger()

class ExternalService:
    def __init__(self):
        self.timeout = 30.0
        
    async def check_server_inventory_health(self) -> Dict[str, Any]:
        """Check Server Inventory Tool health"""
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(
                    f"{settings.server_inventory_url}/health",
                    headers=self._get_server_inventory_headers()
                )
                
                if response.status_code == 200:
                    return {
                        "status": "healthy",
                        "message": "Server Inventory Tool is accessible",
                        "url": settings.server_inventory_url
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "message": f"Server Inventory Tool returned {response.status_code}",
                        "url": settings.server_inventory_url
                    }
                    
        except Exception as e:
            logger.error("Server Inventory health check failed", error=str(e))
            return {
                "status": "unhealthy",
                "message": f"Server Inventory Tool connection failed: {str(e)}",
                "url": settings.server_inventory_url
            }

    async def check_cidr_tool_health(self) -> Dict[str, Any]:
        """Check CIDR Tool health"""
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(
                    f"{settings.cidr_tool_url}/health",
                    headers=self._get_cidr_tool_headers()
                )
                
                if response.status_code == 200:
                    return {
                        "status": "healthy",
                        "message": "CIDR Tool is accessible",
                        "url": settings.cidr_tool_url
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "message": f"CIDR Tool returned {response.status_code}",
                        "url": settings.cidr_tool_url
                    }
                    
        except Exception as e:
            logger.error("CIDR Tool health check failed", error=str(e))
            return {
                "status": "unhealthy",
                "message": f"CIDR Tool connection failed: {str(e)}",
                "url": settings.cidr_tool_url
            }

    async def get_server_inventory(self, filters: Optional[Dict[str, Any]] = None) -> List[ServerInventoryItem]:
        """Fetch all servers from Server Inventory Tool"""
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                # Build query parameters
                params = {}
                if filters:
                    params.update(filters)
                
                response = await client.get(
                    f"{settings.server_inventory_url}/api/servers",
                    headers=self._get_server_inventory_headers(),
                    params=params
                )
                
                if response.status_code == 200:
                    data = response.json()
                    
                    # Convert to our model
                    servers = []
                    for server_data in data.get('servers', []):
                        server = self._convert_server_data(server_data)
                        if server:
                            servers.append(server)
                    
                    logger.info(f"Fetched {len(servers)} servers from Server Inventory Tool")
                    return servers
                else:
                    logger.error(f"Server Inventory API returned {response.status_code}")
                    return self._get_mock_server_data()
                    
        except Exception as e:
            logger.error("Failed to fetch server inventory", error=str(e))
            # Return mock data for development
            return self._get_mock_server_data()

    async def get_cidr_blocks(self, provider: Optional[str] = None) -> List[CIDRBlock]:
        """Fetch CIDR blocks from CIDR Tool"""
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                # Build query parameters
                params = {}
                if provider:
                    params['provider'] = provider
                
                response = await client.get(
                    f"{settings.cidr_tool_url}/api/cidr-blocks",
                    headers=self._get_cidr_tool_headers(),
                    params=params
                )
                
                if response.status_code == 200:
                    data = response.json()
                    
                    # Convert to our model
                    cidr_blocks = []
                    for cidr_data in data.get('cidr_blocks', []):
                        cidr_block = self._convert_cidr_data(cidr_data)
                        if cidr_block:
                            cidr_blocks.append(cidr_block)
                    
                    logger.info(f"Fetched {len(cidr_blocks)} CIDR blocks from CIDR Tool")
                    return cidr_blocks
                else:
                    logger.error(f"CIDR Tool API returned {response.status_code}")
                    return self._get_mock_cidr_data()
                    
        except Exception as e:
            logger.error("Failed to fetch CIDR blocks", error=str(e))
            # Return mock data for development
            return self._get_mock_cidr_data()

    def _get_server_inventory_headers(self) -> Dict[str, str]:
        """Get headers for Server Inventory Tool API"""
        headers = {
            "Content-Type": "application/json",
            "User-Agent": "Cloud-Dashboard/1.0"
        }
        
        if settings.server_inventory_api_key:
            headers["Authorization"] = f"Bearer {settings.server_inventory_api_key}"
            
        return headers

    def _get_cidr_tool_headers(self) -> Dict[str, str]:
        """Get headers for CIDR Tool API"""
        headers = {
            "Content-Type": "application/json",
            "User-Agent": "Cloud-Dashboard/1.0"
        }
        
        if settings.cidr_tool_api_key:
            headers["Authorization"] = f"Bearer {settings.cidr_tool_api_key}"
            
        return headers

    def _convert_server_data(self, server_data: Dict[str, Any]) -> Optional[ServerInventoryItem]:
        """Convert server data from external API to our model"""
        try:
            return ServerInventoryItem(
                id=server_data.get('id', ''),
                hostname=server_data.get('hostname', ''),
                ip_address=server_data.get('ip_address', ''),
                os=server_data.get('operating_system', server_data.get('os', '')),
                cpu=server_data.get('cpu', ''),
                memory=server_data.get('memory', ''),
                storage=server_data.get('storage', ''),
                environment=server_data.get('environment', ''),
                owner=server_data.get('owner', ''),
                status=server_data.get('status', 'unknown')
            )
        except Exception as e:
            logger.error("Failed to convert server data", error=str(e), data=server_data)
            return None

    def _convert_cidr_data(self, cidr_data: Dict[str, Any]) -> Optional[CIDRBlock]:
        """Convert CIDR data from external API to our model"""
        try:
            # Map provider strings to our enum
            provider_map = {
                'aws': CloudProvider.AWS,
                'gcp': CloudProvider.GCP,
                'azure': CloudProvider.AZURE
            }
            
            provider_str = cidr_data.get('provider', 'aws').lower()
            provider = provider_map.get(provider_str, CloudProvider.AWS)
            
            return CIDRBlock(
                id=cidr_data.get('id', ''),
                cidr=cidr_data.get('cidr', ''),
                description=cidr_data.get('description', ''),
                vpc_id=cidr_data.get('vpc_id'),
                provider=provider,
                region=cidr_data.get('region', ''),
                allocation=cidr_data.get('total_ips', cidr_data.get('allocation', 0)),
                used=cidr_data.get('used_ips', cidr_data.get('used', 0)),
                available=cidr_data.get('available_ips', cidr_data.get('available', 0))
            )
        except Exception as e:
            logger.error("Failed to convert CIDR data", error=str(e), data=cidr_data)
            return None

    def _get_mock_server_data(self) -> List[ServerInventoryItem]:
        """Generate mock server data for development"""
        return [
            ServerInventoryItem(
                id="srv-001",
                hostname="hdfc-prod-web-01",
                ip_address="10.0.1.10",
                os="Ubuntu 20.04 LTS",
                cpu="4 vCPUs",
                memory="16 GB",
                storage="100 GB SSD",
                environment="production",
                owner="Amey Narvekar",
                status="active"
            ),
            ServerInventoryItem(
                id="srv-002",
                hostname="hdfc-prod-db-01",
                ip_address="10.0.2.10",
                os="Ubuntu 20.04 LTS",
                cpu="8 vCPUs",
                memory="32 GB",
                storage="500 GB SSD",
                environment="production",
                owner="Amey Narvekar",
                status="active"
            ),
            ServerInventoryItem(
                id="srv-003",
                hostname="hdfc-test-web-01",
                ip_address="10.0.10.10",
                os="Ubuntu 18.04 LTS",
                cpu="2 vCPUs",
                memory="8 GB",
                storage="50 GB SSD",
                environment="testing",
                owner="Test Team",
                status="active"
            ),
            ServerInventoryItem(
                id="srv-004",
                hostname="dev-sandbox-01",
                ip_address="10.0.20.10",
                os="CentOS 7",
                cpu="2 vCPUs",
                memory="4 GB",
                storage="30 GB SSD",
                environment="development",
                owner="Dev Team",
                status="inactive"
            )
        ]

    def _get_mock_cidr_data(self) -> List[CIDRBlock]:
        """Generate mock CIDR data for development"""
        return [
            CIDRBlock(
                id="cidr-001",
                cidr="10.0.0.0/16",
                description="HDFC Production VPC",
                vpc_id="vpc-12345abc",
                provider=CloudProvider.AWS,
                region="us-east-1",
                allocation=65536,
                used=1234,
                available=64302
            ),
            CIDRBlock(
                id="cidr-002",
                cidr="10.1.0.0/16",
                description="HDFC Testing VPC",
                vpc_id="vpc-67890def",
                provider=CloudProvider.AWS,
                region="us-east-1",
                allocation=65536,
                used=234,
                available=65302
            ),
            CIDRBlock(
                id="cidr-003",
                cidr="10.10.0.0/24",
                description="GCP Development Network",
                provider=CloudProvider.GCP,
                region="us-central1",
                allocation=256,
                used=45,
                available=211
            ),
            CIDRBlock(
                id="cidr-004",
                cidr="172.16.0.0/12",
                description="Azure Production Network",
                provider=CloudProvider.AZURE,
                region="eastus",
                allocation=1048576,
                used=12345,
                available=1036231
            )
        ]