import React from 'react';
import { Box, Typography, List, ListItem, ListItemText, ListItemIcon } from '@mui/material';
import { Cloud, Storage, AttachMoney } from '@mui/icons-material';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'resource',
      message: 'New EC2 instance created in AWS',
      timestamp: '2 hours ago',
      icon: <Cloud />,
    },
    {
      id: 2,
      type: 'cost',
      message: 'Monthly cost threshold exceeded',
      timestamp: '4 hours ago',
      icon: <AttachMoney />,
    },
    {
      id: 3,
      type: 'storage',
      message: 'S3 bucket storage increased by 15%',
      timestamp: '6 hours ago',
      icon: <Storage />,
    },
  ];

  return (
    <Box>
      <List>
        {activities.map((activity) => (
          <ListItem key={activity.id} divider>
            <ListItemIcon>{activity.icon}</ListItemIcon>
            <ListItemText
              primary={activity.message}
              secondary={activity.timestamp}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default RecentActivity;