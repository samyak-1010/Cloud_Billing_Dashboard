import React from 'react';
import { Typography, Box, Card, CardContent } from '@mui/material';

const Integration = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Integration
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            External Tools Integration
          </Typography>
          <Typography variant="body1" color="text.secondary">
            This page will display integration status and data from Server Inventory Tool and CIDR Tool.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Integration;