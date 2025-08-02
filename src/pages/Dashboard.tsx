import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Paper,
  Chip,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { CloudResource, Tag, DashboardStats } from '../types';
import { fetchDashboardStats, fetchResources } from '../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

const Dashboard: React.FC = () => {
  const [searchTags, setSearchTags] = useState<Tag[]>([]);
  const [selectedProviders, setSelectedProviders] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState({ key: '', value: '' });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
  });

  const { data: resources, isLoading: resourcesLoading, refetch } = useQuery<CloudResource[]>({
    queryKey: ['resources', searchTags, selectedProviders],
    queryFn: () => fetchResources({ tags: searchTags, providers: selectedProviders }),
  });

  const handleAddTag = () => {
    if (tagInput.key && tagInput.value) {
      setSearchTags([...searchTags, tagInput]);
      setTagInput({ key: '', value: '' });
    }
  };

  const handleRemoveTag = (index: number) => {
    setSearchTags(searchTags.filter((_, i) => i !== index));
  };

  const handleSearch = () => {
    refetch();
  };

  const providerData = stats ? [
    { name: 'AWS', value: stats.resourcesByProvider.aws, color: '#FF9500' },
    { name: 'GCP', value: stats.resourcesByProvider.gcp, color: '#4285F4' },
    { name: 'Azure', value: stats.resourcesByProvider.azure, color: '#0078D4' },
  ] : [];

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header */}
      <Typography variant="h4" gutterBottom>
        Cloud Resources Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Monitor and manage your cloud resources across AWS, GCP, and Azure
      </Typography>

      {/* Search Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Search Filters
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Tag Key"
              value={tagInput.key}
              onChange={(e) => setTagInput({ ...tagInput, key: e.target.value })}
              placeholder="e.g., Environment, Project"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Tag Value"
              value={tagInput.value}
              onChange={(e) => setTagInput({ ...tagInput, value: e.target.value })}
              placeholder="e.g., prod, hdfc"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              variant="contained"
              onClick={handleAddTag}
              disabled={!tagInput.key || !tagInput.value}
              sx={{ height: '56px' }}
            >
              Add Tag
            </Button>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Cloud Providers</InputLabel>
              <Select
                multiple
                value={selectedProviders}
                onChange={(e) => setSelectedProviders(e.target.value as string[])}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value.toUpperCase()} size="small" />
                    ))}
                  </Box>
                )}
              >
                <MenuItem value="aws">AWS</MenuItem>
                <MenuItem value="gcp">GCP</MenuItem>
                <MenuItem value="azure">Azure</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSearch}
              sx={{ height: '56px' }}
            >
              Search Resources
            </Button>
          </Grid>
        </Grid>

        {/* Active Tags */}
        {searchTags.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Active Filters:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {searchTags.map((tag, index) => (
                <Chip
                  key={index}
                  label={`${tag.key}: ${tag.value}`}
                  onDelete={() => handleRemoveTag(index)}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
        )}
      </Paper>

      {/* Stats Cards */}
      {!statsLoading && stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Resources
                </Typography>
                <Typography variant="h4">
                  {stats.totalResources}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Cost (Monthly)
                </Typography>
                <Typography variant="h4">
                  ${stats.totalCost.toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  AWS Resources
                </Typography>
                <Typography variant="h4">
                  {stats.resourcesByProvider.aws}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Active Providers
                </Typography>
                <Typography variant="h4">
                  {Object.values(stats.resourcesByProvider).filter(v => v > 0).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Charts */}
      {!statsLoading && stats && (
        <Grid container spacing={3}>
          {/* Provider Distribution */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Resources by Provider
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={providerData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {providerData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Cost Trend */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cost Trend (Last 7 Days)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.costTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Recent Resources */}
      {!resourcesLoading && resources && resources.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Found Resources ({resources.length})
            </Typography>
            <Grid container spacing={2}>
              {resources.slice(0, 6).map((resource) => (
                <Grid item xs={12} sm={6} md={4} key={resource.id}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      {resource.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {resource.type} • {resource.provider.toUpperCase()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {resource.region}
                    </Typography>
                    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {resource.tags.slice(0, 2).map((tag, index) => (
                        <Chip
                          key={index}
                          label={`${tag.key}: ${tag.value}`}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {resource.tags.length > 2 && (
                        <Chip
                          label={`+${resource.tags.length - 2} more`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                    {resource.cost && (
                      <Typography variant="body2" sx={{ mt: 1, fontWeight: 'bold' }}>
                        ${resource.cost.amount}/month
                      </Typography>
                    )}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Dashboard;