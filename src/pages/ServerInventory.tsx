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
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { ServerInventoryItem } from '../types';
import { fetchServerInventory, fetchServerInventoryByFilters } from '../services/api';

const ServerInventoryPage: React.FC = () => {
  const [filters, setFilters] = useState({
    hostname: '',
    environment: '',
    owner: '',
    status: 'all',
  });

  const { data: servers, isLoading, refetch } = useQuery<ServerInventoryItem[]>({
    queryKey: ['server-inventory', filters],
    queryFn: () => {
      const activeFilters = Object.entries(filters)
        .filter(([key, value]) => value && value !== 'all')
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
      
      return Object.keys(activeFilters).length > 0 
        ? fetchServerInventoryByFilters(activeFilters)
        : fetchServerInventory();
    },
  });

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const columns: GridColDef[] = [
    { field: 'hostname', headerName: 'Hostname', width: 200 },
    { field: 'ipAddress', headerName: 'IP Address', width: 150 },
    { field: 'os', headerName: 'Operating System', width: 180 },
    { field: 'cpu', headerName: 'CPU', width: 120 },
    { field: 'memory', headerName: 'Memory', width: 120 },
    { field: 'storage', headerName: 'Storage', width: 120 },
    { field: 'environment', headerName: 'Environment', width: 130 },
    { field: 'owner', headerName: 'Owner', width: 150 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'active' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Server Inventory
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        VM details from Server Inventory Tool
      </Typography>

      {/* Integration Info */}
      <Alert severity="info" sx={{ mb: 3 }}>
        Data is fetched from the Server Inventory Tool:{' '}
        <Link href="https://serverinventory.fractal.ai/" target="_blank" rel="noopener">
          https://serverinventory.fractal.ai/
        </Link>
      </Alert>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filter Servers
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Hostname"
                value={filters.hostname}
                onChange={(e) => handleFilterChange('hostname', e.target.value)}
                placeholder="Search by hostname"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Environment</InputLabel>
                <Select
                  value={filters.environment}
                  onChange={(e) => handleFilterChange('environment', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="production">Production</MenuItem>
                  <MenuItem value="staging">Staging</MenuItem>
                  <MenuItem value="development">Development</MenuItem>
                  <MenuItem value="testing">Testing</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Owner"
                value={filters.owner}
                onChange={(e) => handleFilterChange('owner', e.target.value)}
                placeholder="Search by owner"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => refetch()}
              >
                Refresh Data
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {servers && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Servers
                </Typography>
                <Typography variant="h4">
                  {servers.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Active Servers
                </Typography>
                <Typography variant="h4">
                  {servers.filter(s => s.status === 'active').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Production Servers
                </Typography>
                <Typography variant="h4">
                  {servers.filter(s => s.environment.toLowerCase().includes('prod')).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Development Servers
                </Typography>
                <Typography variant="h4">
                  {servers.filter(s => s.environment.toLowerCase().includes('dev')).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Server Inventory Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Server Details ({servers?.length || 0} servers)
          </Typography>
          
          {servers && (
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={servers}
                columns={columns}
                pageSize={25}
                rowsPerPageOptions={[25, 50, 100]}
                disableSelectionOnClick
                loading={isLoading}
                getRowClassName={(params) => 
                  params.row.status === 'inactive' ? 'inactive-row' : ''
                }
                sx={{
                  '& .inactive-row': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.08)',
                    },
                  },
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Server Inventory Integration
          </Typography>
          <Typography variant="body2" paragraph>
            This page displays VM details retrieved from the Server Inventory Tool. 
            The tool provides comprehensive information about all virtual machines 
            across different environments including production, staging, development, and testing.
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>Key Features:</strong>
          </Typography>
          <ul>
            <li>Real-time server status monitoring</li>
            <li>Hardware specifications (CPU, Memory, Storage)</li>
            <li>Environment and ownership tracking</li>
            <li>IP address management</li>
            <li>Operating system inventory</li>
          </ul>
          <Typography variant="body2">
            For detailed server management and configuration, visit the{' '}
            <Link href="https://serverinventory.fractal.ai/" target="_blank" rel="noopener">
              Server Inventory Tool
            </Link>
            .
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ServerInventoryPage;