import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ResourcesPage from './pages/Resources';
import CostsPage from './pages/Costs';
import ServerInventoryPage from './pages/ServerInventory';
import CIDRPage from './pages/CIDR';

function App() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/costs" element={<CostsPage />} />
          <Route path="/server-inventory" element={<ServerInventoryPage />} />
          <Route path="/cidr" element={<CIDRPage />} />
        </Routes>
      </Layout>
    </Box>
  );
}

export default App;