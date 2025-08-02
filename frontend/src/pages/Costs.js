import React from 'react';
import { Typography, Box, Card, CardContent } from '@mui/material';

const Costs = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Costs
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Cost Analysis & Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            This page will display cost analysis, trends, and budgeting information across all cloud providers.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Costs;