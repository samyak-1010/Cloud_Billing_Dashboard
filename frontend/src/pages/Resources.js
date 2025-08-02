import React from 'react';
import { Typography, Box, Card, CardContent } from '@mui/material';

const Resources = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Resources
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Cloud Resources Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            This page will display resources from AWS, GCP, and Azure with filtering and search capabilities.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Resources;