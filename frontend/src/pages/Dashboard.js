import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Skeleton,
  Alert,
} from '@mui/material';
import {
  Cloud as CloudIcon,
  AttachMoney as MoneyIcon,
  Storage as StorageIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { format } from 'date-fns';

import { api } from '../services/api';
import CostChart from '../components/charts/CostChart';
import ResourceChart from '../components/charts/ResourceChart';
import RecentActivity from '../components/RecentActivity';

const Dashboard = () => {
  // Fetch dashboard data
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboard',
    async () => {
      const [awsResources, gcpResources, azureResources, combinedCosts] = await Promise.all([
        api.get('/resources/aws/all'),
        api.get('/resources/gcp/all'),
        api.get('/resources/azure/all'),
        api.get('/costs/combined', {
          params: {
            startDate: format(new Date().setDate(1), 'yyyy-MM-dd'),
            endDate: format(new Date(), 'yyyy-MM-dd'),
          },
        }),
      ]);

      return {
        aws: awsResources.data,
        gcp: gcpResources.data,
        azure: azureResources.data,
        costs: combinedCosts.data,
      };
    },
    {
      refetchInterval: 300000, // Refetch every 5 minutes
    }
  );

  // Fetch integration health
  const { data: integrationHealth } = useQuery(
    'integration-health',
    () => api.get('/integration/health'),
    {
      refetchInterval: 60000, // Refetch every minute
    }
  );

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Failed to load dashboard data: {error.message}
      </Alert>
    );
  }

  const getTotalResources = () => {
    if (!dashboardData) return 0;
    return (
      (dashboardData.aws?.total || 0) +
      (dashboardData.gcp?.total || 0) +
      (dashboardData.azure?.total || 0)
    );
  };

  const getTotalCost = () => {
    if (!dashboardData?.costs?.summary?.totalCost) return 0;
    return parseFloat(dashboardData.costs.summary.totalCost);
  };

  const getProviderBreakdown = () => {
    if (!dashboardData?.costs?.summary?.providerBreakdown) return {};
    return dashboardData.costs.summary.providerBreakdown;
  };

  const getResourceBreakdown = () => {
    if (!dashboardData) return {};
    
    const breakdown = {};
    
    // AWS resources
    if (dashboardData.aws?.summary) {
      dashboardData.aws.summary.forEach(item => {
        breakdown[item.type] = (breakdown[item.type] || 0) + item.count;
      });
    }
    
    // GCP resources
    if (dashboardData.gcp?.summary) {
      dashboardData.gcp.summary.forEach(item => {
        breakdown[item.type] = (breakdown[item.type] || 0) + item.count;
      });
    }
    
    // Azure resources
    if (dashboardData.azure?.summary) {
      dashboardData.azure.summary.forEach(item => {
        breakdown[item.type] = (breakdown[item.type] || 0) + item.count;
      });
    }
    
    return breakdown;
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card className="dashboard-card">
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              backgroundColor: `${color}.light`,
              color: `${color}.main`,
              borderRadius: 2,
              p: 1,
              mr: 2,
            }}
          >
            {icon}
          </Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        
        {isLoading ? (
          <Skeleton variant="text" width="60%" height={40} />
        ) : (
          <Typography variant="h4" component="div" sx={{ mb: 1 }}>
            {value}
          </Typography>
        )}
        
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      
      {/* Integration Health Status */}
      {integrationHealth?.data?.overall?.status === 'degraded' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Some external services are experiencing issues. 
          {integrationHealth.data.overall.healthyServices.length > 0 && (
            <span> Healthy services: {integrationHealth.data.overall.healthyServices.join(', ')}</span>
          )}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Resources"
            value={isLoading ? '...' : getTotalResources()}
            icon={<CloudIcon />}
            color="primary"
            subtitle="Across all cloud providers"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Cost"
            value={isLoading ? '...' : `$${getTotalCost().toLocaleString()}`}
            icon={<MoneyIcon />}
            color="success"
            subtitle="Current month"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Storage Used"
            value={isLoading ? '...' : '2.4 TB'}
            icon={<StorageIcon />}
            color="info"
            subtitle="Across all providers"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Performance"
            value={isLoading ? '...' : '98.5%'}
            icon={<SpeedIcon />}
            color="warning"
            subtitle="Uptime this month"
          />
        </Grid>
      </Grid>

      {/* Provider Status */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cloud Provider Status
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label="AWS"
                  color="primary"
                  variant="outlined"
                  icon={<CloudIcon />}
                />
                <Chip
                  label="GCP"
                  color="secondary"
                  variant="outlined"
                  icon={<CloudIcon />}
                />
                <Chip
                  label="Azure"
                  color="info"
                  variant="outlined"
                  icon={<CloudIcon />}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Integration Tools
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label="Server Inventory"
                  color={integrationHealth?.data?.serverInventory?.status === 'healthy' ? 'success' : 'error'}
                  variant="outlined"
                />
                <Chip
                  label="CIDR Tool"
                  color={integrationHealth?.data?.cidrTool?.status === 'healthy' ? 'success' : 'error'}
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost Trends
              </Typography>
              <CostChart data={dashboardData?.costs} isLoading={isLoading} />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Resource Distribution
              </Typography>
              <ResourceChart data={getResourceBreakdown()} isLoading={isLoading} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card className="dashboard-card">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <RecentActivity />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;