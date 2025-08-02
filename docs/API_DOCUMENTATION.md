# Cloud Resources Dashboard API Documentation

## Overview

The Cloud Resources Dashboard API provides endpoints for managing and monitoring cloud resources across AWS, GCP, and Azure, along with cost analysis and integration with external tools.

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://your-domain.com/api`

## Authentication

Currently, the API uses placeholder authentication. In production, implement JWT-based authentication.

## API Endpoints

### Health Check

#### GET /health
Check the health status of the API.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

### AWS Resources

#### GET /resources/aws/tags
Get all available AWS tags.

**Response:**
```json
{
  "success": true,
  "data": {
    "Environment": ["prod", "dev", "test"],
    "Project": ["project-1", "project-2"],
    "Client": ["hdfc", "other-client"]
  },
  "message": "AWS tags fetched successfully"
}
```

#### GET /resources/aws/instances
Get EC2 instances filtered by tags.

**Query Parameters:**
- `tags` (string, optional): JSON string of tags to filter by

**Example:**
```
GET /resources/aws/instances?tags={"Client":"hdfc","Environment":"prod"}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "i-1234567890abcdef0",
      "type": "t3.medium",
      "state": "running",
      "launchTime": "2024-01-01T00:00:00.000Z",
      "privateIp": "10.0.1.100",
      "publicIp": "52.23.45.67",
      "tags": {
        "Client": "hdfc",
        "Environment": "prod"
      },
      "resourceType": "EC2"
    }
  ],
  "count": 1,
  "message": "1 EC2 instances found"
}
```

#### GET /resources/aws/all
Get all AWS resources filtered by tags.

**Query Parameters:**
- `tags` (string, optional): JSON string of tags to filter by

**Response:**
```json
{
  "success": true,
  "data": {
    "resources": {
      "EC2": [...],
      "RDS": [...],
      "S3": [...],
      "Lambda": [...]
    },
    "total": 25,
    "summary": [
      {
        "type": "EC2",
        "count": 10
      },
      {
        "type": "RDS",
        "count": 5
      }
    ]
  },
  "message": "25 AWS resources found"
}
```

### GCP Resources

#### GET /resources/gcp/projects
Get all available GCP projects.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "projectId": "my-project-123",
      "name": "projects/my-project-123",
      "displayName": "My Project",
      "state": "ACTIVE",
      "createTime": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "GCP projects fetched successfully"
}
```

#### GET /resources/gcp/instances
Get Compute Engine instances.

**Query Parameters:**
- `projectId` (string, optional): GCP project ID
- `zone` (string, optional): GCP zone

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "123456789",
      "name": "instance-1",
      "status": "RUNNING",
      "machineType": "n1-standard-2",
      "zone": "us-central1-a",
      "resourceType": "Compute"
    }
  ],
  "count": 1,
  "message": "1 Compute Engine instances found"
}
```

### Azure Resources

#### GET /resources/azure/resource-groups
Get all available Azure resource groups.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "/subscriptions/123/resourceGroups/my-rg",
      "name": "my-rg",
      "location": "East US",
      "tags": {},
      "properties": {}
    }
  ],
  "message": "Azure resource groups fetched successfully"
}
```

#### GET /resources/azure/resources
Get resources in a specific resource group.

**Query Parameters:**
- `resourceGroupName` (string, required): Name of the resource group

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "/subscriptions/123/resourceGroups/my-rg/providers/Microsoft.Compute/virtualMachines/vm1",
      "name": "vm1",
      "type": "Microsoft.Compute/virtualMachines",
      "location": "East US",
      "resourceType": "VM"
    }
  ],
  "count": 1,
  "message": "1 Azure resources found in resource group my-rg"
}
```

### Cost Analysis

#### GET /costs/aws
Get AWS cost data.

**Query Parameters:**
- `startDate` (string, required): Start date in ISO format (YYYY-MM-DD)
- `endDate` (string, required): End date in ISO format (YYYY-MM-DD)
- `tags` (string, optional): JSON string of tags to filter by

**Response:**
```json
{
  "success": true,
  "data": {
    "timePeriod": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "totalCost": "1250.75",
    "currency": "USD",
    "services": [
      {
        "service": "Amazon EC2",
        "cost": "850.25",
        "unit": "USD"
      },
      {
        "service": "Amazon S3",
        "cost": "125.50",
        "unit": "USD"
      }
    ]
  },
  "message": "AWS cost data fetched successfully"
}
```

#### GET /costs/combined
Get combined cost data from all cloud providers.

**Query Parameters:**
- `startDate` (string, required): Start date in ISO format (YYYY-MM-DD)
- `endDate` (string, required): End date in ISO format (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "timePeriod": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "providers": {
      "aws": {
        "totalCost": "1250.75",
        "currency": "USD"
      },
      "gcp": {
        "totalCost": "890.30",
        "currency": "USD"
      },
      "azure": {
        "totalCost": "675.20",
        "currency": "USD"
      }
    },
    "summary": {
      "totalCost": "2816.25",
      "currency": "USD",
      "providerBreakdown": {
        "aws": 1250.75,
        "gcp": 890.30,
        "azure": 675.20
      }
    }
  },
  "message": "Combined cost data fetched successfully"
}
```

### Integration

#### GET /integration/server-inventory
Get VM details from Server Inventory Tool.

**Query Parameters:**
- `project` (string, optional): Project name
- `environment` (string, optional): Environment name
- `client` (string, optional): Client name

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 5,
    "vms": [
      {
        "id": "vm-123",
        "name": "web-server-1",
        "status": "running",
        "type": "t3.medium",
        "region": "us-east-1",
        "privateIp": "10.0.1.100",
        "publicIp": "52.23.45.67",
        "project": "hdfc-project",
        "environment": "prod",
        "client": "hdfc",
        "resourceType": "VM"
      }
    ]
  },
  "message": "5 VMs found in Server Inventory"
}
```

#### GET /integration/cidr-tool
Get networking details from CIDR Tool.

**Query Parameters:**
- `project` (string, optional): Project name
- `vpc` (string, optional): VPC ID
- `subnet` (string, optional): Subnet ID

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 3,
    "networks": [
      {
        "id": "vpc-123",
        "name": "main-vpc",
        "cidr": "10.0.0.0/16",
        "region": "us-east-1",
        "status": "available",
        "subnets": [
          {
            "id": "subnet-123",
            "cidr": "10.0.1.0/24",
            "availabilityZone": "us-east-1a"
          }
        ],
        "project": "hdfc-project",
        "resourceType": "Network"
      }
    ]
  },
  "message": "3 networks found in CIDR Tool"
}
```

#### GET /integration/health
Check health status of external tools.

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "serverInventory": {
      "url": "https://serverinventory.fractal.ai",
      "status": "healthy",
      "responseTime": "150ms",
      "error": null
    },
    "cidrTool": {
      "url": "https://cidr-management-uat.fractal.ai",
      "status": "healthy",
      "responseTime": "200ms",
      "error": null
    },
    "overall": {
      "status": "healthy",
      "healthyServices": ["serverInventory", "cidrTool"]
    }
  },
  "message": "Health check completed"
}
```

## Error Responses

All endpoints return error responses in the following format:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details (optional)"
}
```

### Common HTTP Status Codes

- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error
- `503` - Service Unavailable

## Rate Limiting

The API implements rate limiting with the following limits:
- 100 requests per 15 minutes per IP address
- Rate limit headers are included in responses

## Testing

### Test Cases from BRD

The following test cases from the Business Requirements Document are supported:

1. **Fetch Resources by Tags**
   - Use the `/resources/aws/all` endpoint with tag filters
   - Example tags: `Client=hdfc`, `Environment=prod`, `Project=24-CPR-8532`

2. **Fetch VM Details**
   - Use the `/integration/server-inventory` endpoint
   - Filter by project, environment, and client parameters

3. **Fetch Networking Details**
   - Use the `/integration/cidr-tool` endpoint
   - Filter by project, VPC, and subnet parameters

## Development

### Running Locally

1. Clone the repository
2. Copy `.env.example` to `.env` and configure your credentials
3. Install dependencies: `npm install`
4. Start the backend: `npm run dev`
5. Start the frontend: `cd frontend && npm start`

### Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Security Considerations

1. **Environment Variables**: Store sensitive credentials in environment variables
2. **Rate Limiting**: Implemented to prevent abuse
3. **Input Validation**: All inputs are validated using express-validator
4. **Error Handling**: Comprehensive error handling without exposing sensitive information
5. **CORS**: Configured for specific origins
6. **Helmet**: Security headers enabled

## Monitoring and Logging

- All API requests are logged with timestamps and user information
- Error logs include stack traces and request details
- Health check endpoints for monitoring
- Integration health monitoring for external tools

## Future Enhancements

1. **Authentication**: Implement JWT-based authentication
2. **Caching**: Redis-based caching for frequently accessed data
3. **Real-time Updates**: WebSocket support for real-time data updates
4. **Advanced Filtering**: More sophisticated filtering and search capabilities
5. **Export Functionality**: CSV/Excel export of resource and cost data
6. **Alerting**: Cost threshold alerts and notifications
7. **Multi-tenancy**: Support for multiple organizations/tenants