import React from 'react';
import { Box, Typography, Skeleton } from '@mui/material';

const ResourceChart = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Skeleton variant="rectangular" width="100%" height={250} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant="body1" color="text.secondary">
        Resource Chart Component - Will display resource distribution
      </Typography>
    </Box>
  );
};

export default ResourceChart;