# Cloud Resources Dashboard

A comprehensive dashboard for monitoring and managing cloud resources across AWS, GCP, and Azure with integrated cost analysis and external tool integration.

## 🌟 Features

- **Multi-Cloud Resource Management**: View and manage resources across AWS, GCP, and Azure
- **Advanced Tag-Based Filtering**: Search resources using custom tags and filters
- **Real-Time Cost Analysis**: Monitor costs with detailed breakdowns and trends
- **Server Inventory Integration**: VM details from external Server Inventory Tool
- **CIDR Management Integration**: Network IP address management across providers
- **Modern UI**: Beautiful, responsive interface built with Material-UI
- **Real-Time Data**: Live updates with React Query
- **Comprehensive Logging**: Structured logging with error tracking

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **React 18** with TypeScript
- **Material-UI** for modern, accessible UI components
- **React Query** for server state management
- **Recharts** for data visualization
- **React Router** for navigation

### Backend (FastAPI + Python)
- **FastAPI** for high-performance API
- **Boto3** for AWS integration
- **Google Cloud SDK** for GCP integration
- **Azure SDK** for Azure integration
- **Structured logging** with Structlog
- **Pydantic** for data validation

## 📋 Requirements

### Prerequisites
- **Node.js** >= 16.x
- **Python** >= 3.9
- **npm** or **yarn**
- **pip** or **poetry**

### Cloud Provider Access
- **AWS**: Access keys or IAM role with appropriate permissions
- **GCP**: Service account credentials with necessary scopes
- **Azure**: Service principal with subscription access

### External Tools
- **Server Inventory Tool**: https://serverinventory.fractal.ai/
- **CIDR Management Tool**: https://cidr-management-uat.fractal.ai/

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd cloud-resources-dashboard
```

### 2. Backend Setup
```bash
# Install Python dependencies
cd backend
pip install -r requirements.txt

# Copy environment template
cp ../.env.example .env

# Configure your cloud credentials and API keys in .env
# See Configuration section below

# Start the backend server
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup
```bash
# Install Node.js dependencies
npm install

# Start the development server
npm start
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## ⚙️ Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here
AWS_REGION=us-east-1

# GCP Configuration
GCP_PROJECT_ID=your_gcp_project_id
GCP_CREDENTIALS_PATH=/path/to/credentials.json

# Azure Configuration
AZURE_SUBSCRIPTION_ID=your_azure_subscription_id
AZURE_TENANT_ID=your_azure_tenant_id
AZURE_CLIENT_ID=your_azure_client_id
AZURE_CLIENT_SECRET=your_azure_client_secret

# External Tools
SERVER_INVENTORY_URL=https://serverinventory.fractal.ai
SERVER_INVENTORY_API_KEY=your_api_key

CIDR_TOOL_URL=https://cidr-management-uat.fractal.ai
CIDR_TOOL_API_KEY=your_api_key
```

### AWS Permissions

Required AWS IAM permissions:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ec2:DescribeInstances",
                "ec2:DescribeTags",
                "ec2:DescribeRegions",
                "ce:GetCostAndUsage",
                "ce:GetUsageReport",
                "resourcegroupstaggingapi:GetResources"
            ],
            "Resource": "*"
        }
    ]
}
```

## 🏷️ Tag-Based Resource Search

The dashboard supports searching resources using various tag combinations:

### Test Data Tags
Use these tags to test the BRD requirements:

```javascript
// Example tag combinations for testing
{
  "Client": "hdfc",
  "Client_billable": "yes",
  "Environment": "prod",
  "Name": "hdfc-hdfcbankeva2024-25-HDFC MLSmartsearch",
  "Owner": "Amey Narvekar",
  "Project": "24-CPR-8532",
  "Project-Name": "HDFCBankEVA2024-25",
  "SOW": "24-CPR-8532-sow-1"
}
```

## 📊 API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Combined statistics
- `GET /api/dashboard/summary` - Dashboard summary
- `GET /api/dashboard/health` - Health check all services

### Resources
- `POST /api/resources/search` - Search resources with filters
- `GET /api/resources/` - Get all resources
- `GET /api/resources/by-provider/{provider}` - Provider-specific resources

### AWS
- `POST /api/aws/resources` - Get AWS resources by tags
- `GET /api/aws/tags` - Get all AWS tags
- `POST /api/aws/costs` - Get AWS cost data
- `GET /api/aws/cost-analysis` - AWS cost analysis

### External Tools
- `GET /api/server-inventory/` - Get server inventory
- `POST /api/server-inventory/search` - Search servers
- `GET /api/cidr/` - Get CIDR blocks
- `GET /api/cidr/provider/{provider}` - Provider-specific CIDR blocks

## 🧪 Testing

### Manual Testing
1. **Tag Search**: Use the BRD test tags to verify resource filtering
2. **Cost Analysis**: Check cost trends and breakdowns
3. **External Tools**: Verify Server Inventory and CIDR tool integration
4. **Multi-Provider**: Test AWS, GCP, and Azure resource fetching

### UAT Testers
- Gurmeet Kaur Saini
- Cloud Admins

### Test Cases
Verify the system fetches and displays resources based on:
- Client tags (e.g., 'Client' = 'hdfc')
- Environment tags (e.g., 'Environment' = 'prod')
- Project tags (e.g., 'Project' = '24-CPR-8532')

## 🏢 Business Integration

### Fractal Access
The dashboard is designed for **entire Fractal** access to:
- View resources under project codes
- Monitor associated costs
- Track resource utilization
- Manage cloud inventory

### ERP Integration
Future enhancement will integrate with ERP systems for:
- Project code validation
- Cost allocation
- Budget tracking
- Billing automation

## 🔧 Development

### Project Structure
```
cloud-resources-dashboard/
├── backend/                  # FastAPI backend
│   ├── core/                # Core utilities
│   ├── models/              # Data models
│   ├── routers/             # API routes
│   ├── services/            # Business logic
│   └── main.py              # Application entry
├── src/                     # React frontend
│   ├── components/          # Reusable components
│   ├── pages/               # Page components
│   ├── services/            # API services
│   └── types/               # TypeScript types
├── public/                  # Static assets
└── package.json             # Dependencies
```

### Adding New Cloud Providers
1. Create service class in `backend/services/`
2. Add router in `backend/routers/`
3. Update dashboard service aggregation
4. Add frontend API calls
5. Update UI components

### Adding New External Tools
1. Extend `ExternalService` class
2. Add new API endpoints
3. Create frontend integration
4. Update dashboard aggregation

## 🚀 Deployment

### Production Deployment
1. **Environment Setup**:
   ```bash
   # Set production environment variables
   export DEBUG=false
   export LOG_LEVEL=INFO
   export LOG_FORMAT=json
   ```

2. **Backend Deployment**:
   ```bash
   # Install production dependencies
   pip install -r requirements.txt
   
   # Run with Gunicorn
   gunicorn -w 4 -k uvicorn.workers.UvicornWorker backend.main:app
   ```

3. **Frontend Deployment**:
   ```bash
   # Build for production
   npm run build
   
   # Serve with nginx or similar
   ```

### Docker Support
```dockerfile
# Example Dockerfile structure
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is proprietary software developed for Fractal Analytics.

## 🆘 Support

For support and questions:
- **Internal**: Contact Cloud Team
- **External Tools**: 
  - Server Inventory: https://serverinventory.fractal.ai/
  - CIDR Management: https://cidr-management-uat.fractal.ai/

## 🔮 Future Enhancements

- [ ] GCP and Azure full integration
- [ ] ERP system integration
- [ ] Real-time notifications
- [ ] Advanced cost optimization recommendations
- [ ] Resource lifecycle management
- [ ] Automated scaling recommendations
- [ ] Compliance and security scanning
- [ ] Custom dashboard widgets
- [ ] API rate limiting and caching
- [ ] Multi-tenant support