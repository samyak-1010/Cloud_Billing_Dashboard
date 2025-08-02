import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Chip,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQuery } from '@tanstack/react-query';

const CostsPage: React.FC = () => {
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [timePeriod, setTimePeriod] = useState<string>('30d');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Mock data for demonstration
  const costTrendData = [
    { date: '2024-01-01', aws: 1200, gcp: 800, azure: 600 },
    { date: '2024-01-02', aws: 1150, gcp: 850, azure: 620 },
    { date: '2024-01-03', aws: 1300, gcp: 780, azure: 580 },
    { date: '2024-01-04', aws: 1250, gcp: 900, azure: 650 },
    { date: '2024-01-05', aws: 1100, gcp: 820, azure: 610 },
    { date: '2024-01-06', aws: 1400, gcp: 760, azure: 590 },
    { date: '2024-01-07', aws: 1350, gcp: 880, azure: 640 },
  ];

  const serviceBreakdown = [
    { name: 'EC2 Instances', value: 2400, color: '#8884d8' },
    { name: 'RDS', value: 800, color: '#82ca9d' },
    { name: 'S3 Storage', value: 300, color: '#ffc658' },
    { name: 'Lambda', value: 150, color: '#ff7300' },
    { name: 'CloudWatch', value: 100, color: '#00ff00' },
  ];

  const costByTag = [
    { tag: 'Client: HDFC', cost: 3200 },
    { tag: 'Environment: Prod', cost: 2800 },
    { tag: 'Project: 24-CPR-8532', cost: 2500 },
    { tag: 'Environment: Dev', cost: 800 },
    { tag: 'Environment: Test', cost: 450 },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Cost Analysis
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Monitor and analyze costs across all cloud providers
      </Typography>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Cost Filters
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Provider</InputLabel>
                <Select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                >
                  <MenuItem value="all">All Providers</MenuItem>
                  <MenuItem value="aws">AWS</MenuItem>
                  <MenuItem value="gcp">GCP</MenuItem>
                  <MenuItem value="azure">Azure</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Time Period</InputLabel>
                <Select
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(e.target.value)}
                >
                  <MenuItem value="7d">Last 7 Days</MenuItem>
                  <MenuItem value="30d">Last 30 Days</MenuItem>
                  <MenuItem value="90d">Last 90 Days</MenuItem>
                  <MenuItem value="1y">Last Year</MenuItem>
                  <MenuItem value="custom">Custom Range</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Button
                variant="contained"
                color="primary"
                sx={{ height: '56px' }}
              >
                Generate Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Monthly Cost
              </Typography>
              <Typography variant="h4">
                $8,750
              </Typography>
              <Typography variant="body2" color="success.main">
                ↓ 5.2% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                AWS Costs
              </Typography>
              <Typography variant="h4">
                $4,200
              </Typography>
              <Typography variant="body2" color="error.main">
                ↑ 2.1% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                GCP Costs
              </Typography>
              <Typography variant="h4">
                $2,800
              </Typography>
              <Typography variant="body2" color="success.main">
                ↓ 8.5% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Azure Costs
              </Typography>
              <Typography variant="h4">
                $1,750
              </Typography>
              <Typography variant="body2" color="success.main">
                ↓ 12.3% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Cost Trend */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost Trend - Last 7 Days
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={costTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="aws"
                    stroke="#FF9500"
                    strokeWidth={2}
                    name="AWS"
                  />
                  <Line
                    type="monotone"
                    dataKey="gcp"
                    stroke="#4285F4"
                    strokeWidth={2}
                    name="GCP"
                  />
                  <Line
                    type="monotone"
                    dataKey="azure"
                    stroke="#0078D4"
                    strokeWidth={2}
                    name="Azure"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Service Breakdown */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost by Service
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={serviceBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {serviceBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost by Tags */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost by Tags
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={costByTag}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tag" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="cost" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Optimization Recommendations */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost Optimization Recommendations
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ mb: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Underutilized EC2 Instances
                  </Typography>
                  <Typography variant="body2">
                    5 instances with &lt;10% CPU utilization. Potential savings: $580/month
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Reserved Instance Opportunities
                  </Typography>
                  <Typography variant="body2">
                    Convert 8 on-demand instances to reserved. Potential savings: $1,200/month
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Unused Storage Volumes
                  </Typography>
                  <Typography variant="body2">
                    12 unattached EBS volumes. Potential savings: $240/month
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CostsPage;