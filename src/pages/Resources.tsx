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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { CloudResource, Tag } from '../types';
import { fetchResources } from '../services/api';

const Resources: React.FC = () => {
  const [searchTags, setSearchTags] = useState<Tag[]>([]);
  const [selectedProviders, setSelectedProviders] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState({ key: '', value: '' });
  const [selectedResource, setSelectedResource] = useState<CloudResource | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { data: resources, isLoading, refetch } = useQuery<CloudResource[]>({
    queryKey: ['all-resources', searchTags, selectedProviders],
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

  const handleRowClick = (resource: CloudResource) => {
    setSelectedResource(resource);
    setDetailsOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'type', headerName: 'Type', width: 150 },
    { field: 'provider', headerName: 'Provider', width: 100 },
    { field: 'region', headerName: 'Region', width: 150 },
    { field: 'status', headerName: 'Status', width: 120 },
    {
      field: 'cost',
      headerName: 'Monthly Cost',
      width: 130,
      renderCell: (params) => {
        return params.value ? `$${params.value.amount}` : 'N/A';
      },
    },
    {
      field: 'tags',
      headerName: 'Tags',
      width: 300,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {params.value.slice(0, 2).map((tag: Tag, index: number) => (
            <Chip
              key={index}
              label={`${tag.key}: ${tag.value}`}
              size="small"
              variant="outlined"
            />
          ))}
          {params.value.length > 2 && (
            <Chip
              label={`+${params.value.length - 2}`}
              size="small"
              variant="outlined"
            />
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Cloud Resources
      </Typography>

      {/* Search Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filter Resources
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tag Key"
                value={tagInput.key}
                onChange={(e) => setTagInput({ ...tagInput, key: e.target.value })}
                placeholder="Client, Environment, Project"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tag Value"
                value={tagInput.value}
                onChange={(e) => setTagInput({ ...tagInput, value: e.target.value })}
                placeholder="hdfc, prod, 24-CPR-8532"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                onClick={handleAddTag}
                disabled={!tagInput.key || !tagInput.value}
                sx={{ height: '56px' }}
              >
                Add Filter
              </Button>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Providers</InputLabel>
                <Select
                  multiple
                  value={selectedProviders}
                  onChange={(e) => setSelectedProviders(e.target.value as string[])}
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
                onClick={() => refetch()}
                sx={{ height: '56px' }}
              >
                Search Resources
              </Button>
            </Grid>
          </Grid>

          {/* Active Filters */}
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
        </CardContent>
      </Card>

      {/* Resources Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Resources ({resources?.length || 0})
          </Typography>
          
          {resources && (
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={resources}
                columns={columns}
                pageSize={25}
                rowsPerPageOptions={[25, 50, 100]}
                disableSelectionOnClick
                onRowClick={(params) => handleRowClick(params.row)}
                loading={isLoading}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Resource Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Resource Details
        </DialogTitle>
        <DialogContent>
          {selectedResource && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h6">{selectedResource.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedResource.id}
                </Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Type</Typography>
                <Typography>{selectedResource.type}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Provider</Typography>
                <Typography>{selectedResource.provider.toUpperCase()}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Region</Typography>
                <Typography>{selectedResource.region}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Status</Typography>
                <Typography>{selectedResource.status}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Created At</Typography>
                <Typography>{new Date(selectedResource.createdAt).toLocaleDateString()}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="subtitle2">Monthly Cost</Typography>
                <Typography>
                  {selectedResource.cost ? `$${selectedResource.cost.amount}` : 'N/A'}
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>Tags</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedResource.tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={`${tag.key}: ${tag.value}`}
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Resources;