import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Link,
  LinearProgress,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { CIDRBlock } from '../types';
import { fetchCIDRBlocks, fetchCIDRByProvider } from '../services/api';

const CIDRPage: React.FC = () => {
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [searchCIDR, setSearchCIDR] = useState('');

  const { data: cidrBlocks, isLoading, refetch } = useQuery<CIDRBlock[]>({
    queryKey: ['cidr-blocks', selectedProvider],
    queryFn: () => {
      return selectedProvider === 'all' 
        ? fetchCIDRBlocks()
        : fetchCIDRByProvider(selectedProvider);
    },
  });

  const filteredBlocks = cidrBlocks?.filter(block => 
    searchCIDR === '' || 
    block.cidr.includes(searchCIDR) || 
    block.description.toLowerCase().includes(searchCIDR.toLowerCase())
  ) || [];

  const getUtilizationColor = (utilization: number) => {
    if (utilization < 50) return 'success';
    if (utilization < 80) return 'warning';
    return 'error';
  };

  const columns: GridColDef[] = [
    { field: 'cidr', headerName: 'CIDR Block', width: 150 },
    { field: 'description', headerName: 'Description', width: 250 },
    {
      field: 'provider',
      headerName: 'Provider',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value.toUpperCase()}
          size="small"
          color={
            params.value === 'aws' ? 'warning' :
            params.value === 'gcp' ? 'info' :
            params.value === 'azure' ? 'primary' : 'default'
          }
        />
      ),
    },
    { field: 'region', headerName: 'Region', width: 130 },
    { field: 'vpcId', headerName: 'VPC ID', width: 180 },
    { field: 'allocation', headerName: 'Total IPs', width: 100 },
    { field: 'used', headerName: 'Used IPs', width: 100 },
    { field: 'available', headerName: 'Available IPs', width: 120 },
    {
      field: 'utilization',
      headerName: 'Utilization',
      width: 150,
      renderCell: (params) => {
        const utilization = (params.row.used / params.row.allocation) * 100;
        return (
          <Box sx={{ width: '100%' }}>
            <LinearProgress
              variant="determinate"
              value={utilization}
              color={getUtilizationColor(utilization)}
              sx={{ mb: 0.5 }}
            />
            <Typography variant="caption">
              {utilization.toFixed(1)}%
            </Typography>
          </Box>
        );
      },
    },
  ];

  const totalIPs = filteredBlocks.reduce((sum, block) => sum + block.allocation, 0);
  const usedIPs = filteredBlocks.reduce((sum, block) => sum + block.used, 0);
  const availableIPs = totalIPs - usedIPs;
  const overallUtilization = totalIPs > 0 ? (usedIPs / totalIPs) * 100 : 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        CIDR Management
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Network IP address management across cloud providers
      </Typography>

      {/* Integration Info */}
      <Alert severity="info" sx={{ mb: 3 }}>
        Data is fetched from the CIDR Management Tool:{' '}
        <Link href="https://cidr-management-uat.fractal.ai/" target="_blank" rel="noopener">
          https://cidr-management-uat.fractal.ai/
        </Link>
      </Alert>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filter CIDR Blocks
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Search CIDR or Description"
                value={searchCIDR}
                onChange={(e) => setSearchCIDR(e.target.value)}
                placeholder="10.0.0.0/16 or vpc-prod"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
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
            
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => refetch()}
                sx={{ height: '56px' }}
              >
                Refresh Data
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
                Total CIDR Blocks
              </Typography>
              <Typography variant="h4">
                {filteredBlocks.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total IP Addresses
              </Typography>
              <Typography variant="h4">
                {totalIPs.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Used IP Addresses
              </Typography>
              <Typography variant="h4">
                {usedIPs.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {overallUtilization.toFixed(1)}% utilized
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Available IPs
              </Typography>
              <Typography variant="h4" color="success.main">
                {availableIPs.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Provider Distribution */}
      {filteredBlocks.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  AWS CIDR Blocks
                </Typography>
                <Typography variant="h3" color="warning.main">
                  {filteredBlocks.filter(b => b.provider === 'aws').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {filteredBlocks.filter(b => b.provider === 'aws').reduce((sum, b) => sum + b.allocation, 0).toLocaleString()} IPs
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  GCP CIDR Blocks
                </Typography>
                <Typography variant="h3" color="info.main">
                  {filteredBlocks.filter(b => b.provider === 'gcp').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {filteredBlocks.filter(b => b.provider === 'gcp').reduce((sum, b) => sum + b.allocation, 0).toLocaleString()} IPs
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Azure CIDR Blocks
                </Typography>
                <Typography variant="h3" color="primary.main">
                  {filteredBlocks.filter(b => b.provider === 'azure').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {filteredBlocks.filter(b => b.provider === 'azure').reduce((sum, b) => sum + b.allocation, 0).toLocaleString()} IPs
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* CIDR Blocks Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            CIDR Block Details ({filteredBlocks.length} blocks)
          </Typography>
          
          <Box sx={{ height: 600, width: '100%' }}>
            <DataGrid
              rows={filteredBlocks}
              columns={columns}
              pageSize={25}
              rowsPerPageOptions={[25, 50, 100]}
              disableSelectionOnClick
              loading={isLoading}
              getRowClassName={(params) => {
                const utilization = (params.row.used / params.row.allocation) * 100;
                return utilization > 90 ? 'high-utilization-row' : '';
              }}
              sx={{
                '& .high-utilization-row': {
                  backgroundColor: 'rgba(244, 67, 54, 0.08)',
                  '&:hover': {
                    backgroundColor: 'rgba(244, 67, 54, 0.12)',
                  },
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            CIDR Management Integration
          </Typography>
          <Typography variant="body2" paragraph>
            This page displays networking details retrieved from the CIDR Management Tool. 
            The tool provides comprehensive IP address management across all cloud providers,
            helping track utilization and plan network expansions.
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>Key Features:</strong>
          </Typography>
          <ul>
            <li>IP address allocation tracking</li>
            <li>CIDR block utilization monitoring</li>
            <li>Multi-cloud network visibility</li>
            <li>VPC and subnet management</li>
            <li>IP conflict detection and prevention</li>
          </ul>
          <Typography variant="body2">
            For detailed network management and CIDR planning, visit the{' '}
            <Link href="https://cidr-management-uat.fractal.ai/" target="_blank" rel="noopener">
              CIDR Management Tool
            </Link>
            .
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CIDRPage;