# Cloud Resources and Cost Automation Dashboard

A comprehensive web application for automating the retrieval of cloud resources and their associated costs across AWS, GCP, and Azure, with integration of Server Inventory Tool and CIDR Tool.

## Features

- **Multi-Cloud Resource Management**: Fetch resources from AWS, GCP, and Azure based on specific tags
- **Cost Analysis**: Display detailed cost information for resources
- **Server Inventory Integration**: Fetch VM details using the Server Inventory Tool
- **CIDR Tool Integration**: Fetch networking details using the CIDR Tool
- **Real-time Data**: Perform data retrieval in real-time
- **Scalable Architecture**: Support multiple concurrent user requests
- **Error Handling**: Comprehensive error handling and logging
- **Modern UI**: Beautiful and responsive user interface

## Tech Stack

- **Frontend**: React.js with TypeScript, Material-UI
- **Backend**: Node.js with Express.js
- **Database**: MongoDB (for caching and user preferences)
- **Authentication**: JWT-based authentication
- **Cloud APIs**: AWS SDK, Google Cloud SDK, Azure SDK
- **Deployment**: Docker containerization

## Project Structure

```
├── frontend/                 # React frontend application
├── backend/                  # Node.js backend API
├── docker/                   # Docker configuration files
├── docs/                     # Documentation
└── scripts/                  # Utility scripts
```

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-resources-dashboard
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your cloud provider credentials
   ```

3. **Start with Docker**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Configuration

### Cloud Provider Credentials

#### AWS
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- AWS_REGION

#### GCP
- GOOGLE_APPLICATION_CREDENTIALS
- GCP_PROJECT_ID

#### Azure
- AZURE_CLIENT_ID
- AZURE_CLIENT_SECRET
- AZURE_TENANT_ID
- AZURE_SUBSCRIPTION_ID

### External Tools Integration
- SERVER_INVENTORY_URL: https://serverinventory.fractal.ai/
- CIDR_TOOL_URL: https://cidr-management-uat.fractal.ai/

## API Documentation

### Cloud Resources API
- `GET /api/resources/aws` - Fetch AWS resources by tags
- `GET /api/resources/gcp` - Fetch GCP resources by tags
- `GET /api/resources/azure` - Fetch Azure resources by tags

### Cost Analysis API
- `GET /api/costs/aws` - Fetch AWS cost data
- `GET /api/costs/gcp` - Fetch GCP cost data
- `GET /api/costs/azure` - Fetch Azure cost data

### Integration API
- `GET /api/integration/server-inventory` - Fetch VM details
- `GET /api/integration/cidr-tool` - Fetch networking details

## Testing

Run the test suite:
```bash
npm test
```

## Deployment

The application is containerized and can be deployed using:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.