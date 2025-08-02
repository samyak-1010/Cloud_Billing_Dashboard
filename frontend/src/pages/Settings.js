import React from 'react';
import { Typography, Box, Card, CardContent } from '@mui/material';

const Settings = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Application Settings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            This page will contain application configuration, user preferences, and system settings.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;