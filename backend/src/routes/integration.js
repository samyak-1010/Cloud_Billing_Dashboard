const express = require('express');
const { query, body, validationResult } = require('express-validator');
const axios = require('axios');
const logger = require('../utils/logger');

const router = express.Router();

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

/**
 * @route   GET /api/integration/server-inventory
 * @desc    Fetch VM details from Server Inventory Tool
 * @access  Public
 */
router.get('/server-inventory', [
  query('project').optional().isString().withMessage('Project must be a string'),
  query('environment').optional().isString().withMessage('Environment must be a string'),
  query('client').optional().isString().withMessage('Client must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/integration/server-inventory - Fetching VM details');
    
    const { project, environment, client } = req.query;
    const serverInventoryUrl = process.env.SERVER_INVENTORY_URL || 'https://serverinventory.fractal.ai';
    
    // Build query parameters
    const queryParams = new URLSearchParams();
    if (project) queryParams.append('project', project);
    if (environment) queryParams.append('environment', environment);
    if (client) queryParams.append('client', client);
    
    const url = `${serverInventoryUrl}/api/vms?${queryParams.toString()}`;
    
    logger.info(`Making request to Server Inventory Tool: ${url}`);
    
    const response = await axios.get(url, {
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Cloud-Resources-Dashboard/1.0'
      }
    });
    
    const vmData = response.data;
    
    // Transform the data to match our format
    const transformedData = {
      total: vmData.length || 0,
      vms: vmData.map(vm => ({
        id: vm.id || vm.instanceId,
        name: vm.name || vm.hostname,
        status: vm.status || vm.state,
        type: vm.instanceType || vm.type,
        region: vm.region || vm.availabilityZone,
        privateIp: vm.privateIpAddress,
        publicIp: vm.publicIpAddress,
        platform: vm.platform,
        launchTime: vm.launchTime,
        tags: vm.tags || {},
        project: vm.project || project,
        environment: vm.environment || environment,
        client: vm.client || client,
        resourceType: 'VM'
      }))
    };
    
    res.json({
      success: true,
      data: transformedData,
      message: `${transformedData.total} VMs found in Server Inventory`
    });
    
  } catch (error) {
    logger.error('Error fetching from Server Inventory Tool:', error.message);
    
    // Return a more user-friendly error
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return res.status(503).json({
        success: false,
        error: 'Server Inventory Tool is currently unavailable',
        details: 'The service is either down or not accessible'
      });
    }
    
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: 'Failed to fetch data from Server Inventory Tool',
        details: error.response.data || error.message
      });
    }
    
    next(error);
  }
});

/**
 * @route   GET /api/integration/cidr-tool
 * @desc    Fetch networking details from CIDR Tool
 * @access  Public
 */
router.get('/cidr-tool', [
  query('project').optional().isString().withMessage('Project must be a string'),
  query('vpc').optional().isString().withMessage('VPC must be a string'),
  query('subnet').optional().isString().withMessage('Subnet must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/integration/cidr-tool - Fetching networking details');
    
    const { project, vpc, subnet } = req.query;
    const cidrToolUrl = process.env.CIDR_TOOL_URL || 'https://cidr-management-uat.fractal.ai';
    
    // Build query parameters
    const queryParams = new URLSearchParams();
    if (project) queryParams.append('project', project);
    if (vpc) queryParams.append('vpc', vpc);
    if (subnet) queryParams.append('subnet', subnet);
    
    const url = `${cidrToolUrl}/api/networks?${queryParams.toString()}`;
    
    logger.info(`Making request to CIDR Tool: ${url}`);
    
    const response = await axios.get(url, {
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Cloud-Resources-Dashboard/1.0'
      }
    });
    
    const networkData = response.data;
    
    // Transform the data to match our format
    const transformedData = {
      total: networkData.length || 0,
      networks: networkData.map(network => ({
        id: network.id || network.vpcId,
        name: network.name || network.vpcName,
        cidr: network.cidrBlock || network.cidr,
        region: network.region || network.availabilityZone,
        status: network.state || network.status,
        subnets: network.subnets || [],
        routeTables: network.routeTables || [],
        securityGroups: network.securityGroups || [],
        project: network.project || project,
        resourceType: 'Network'
      }))
    };
    
    res.json({
      success: true,
      data: transformedData,
      message: `${transformedData.total} networks found in CIDR Tool`
    });
    
  } catch (error) {
    logger.error('Error fetching from CIDR Tool:', error.message);
    
    // Return a more user-friendly error
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return res.status(503).json({
        success: false,
        error: 'CIDR Tool is currently unavailable',
        details: 'The service is either down or not accessible'
      });
    }
    
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: 'Failed to fetch data from CIDR Tool',
        details: error.response.data || error.message
      });
    }
    
    next(error);
  }
});

/**
 * @route   POST /api/integration/combined
 * @desc    Fetch combined data from both Server Inventory and CIDR tools
 * @access  Public
 */
router.post('/combined', [
  body('project').optional().isString().withMessage('Project must be a string'),
  body('environment').optional().isString().withMessage('Environment must be a string'),
  body('client').optional().isString().withMessage('Client must be a string'),
  body('vpc').optional().isString().withMessage('VPC must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('POST /api/integration/combined - Fetching combined data from external tools');
    
    const { project, environment, client, vpc } = req.body;
    
    // Fetch data from both tools in parallel
    const [serverInventoryResponse, cidrToolResponse] = await Promise.allSettled([
      axios.get(`${process.env.SERVER_INVENTORY_URL || 'https://serverinventory.fractal.ai'}/api/vms`, {
        params: { project, environment, client },
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Cloud-Resources-Dashboard/1.0'
        }
      }),
      axios.get(`${process.env.CIDR_TOOL_URL || 'https://cidr-management-uat.fractal.ai'}/api/networks`, {
        params: { project, vpc },
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Cloud-Resources-Dashboard/1.0'
        }
      })
    ]);
    
    const combinedData = {
      project,
      environment,
      client,
      vpc,
      serverInventory: {
        success: serverInventoryResponse.status === 'fulfilled',
        data: serverInventoryResponse.status === 'fulfilled' ? serverInventoryResponse.value.data : null,
        error: serverInventoryResponse.status === 'rejected' ? serverInventoryResponse.reason.message : null
      },
      cidrTool: {
        success: cidrToolResponse.status === 'fulfilled',
        data: cidrToolResponse.status === 'fulfilled' ? cidrToolResponse.value.data : null,
        error: cidrToolResponse.status === 'rejected' ? cidrToolResponse.reason.message : null
      },
      summary: {
        totalVMs: serverInventoryResponse.status === 'fulfilled' ? serverInventoryResponse.value.data.length : 0,
        totalNetworks: cidrToolResponse.status === 'fulfilled' ? cidrToolResponse.value.data.length : 0
      }
    };
    
    res.json({
      success: true,
      data: combinedData,
      message: 'Combined data fetched successfully'
    });
    
  } catch (error) {
    logger.error('Error fetching combined data:', error);
    next(error);
  }
});

/**
 * @route   GET /api/integration/health
 * @desc    Check health status of external tools
 * @access  Public
 */
router.get('/health', async (req, res, next) => {
  try {
    logger.info('GET /api/integration/health - Checking external tools health');
    
    const serverInventoryUrl = process.env.SERVER_INVENTORY_URL || 'https://serverinventory.fractal.ai';
    const cidrToolUrl = process.env.CIDR_TOOL_URL || 'https://cidr-management-uat.fractal.ai';
    
    // Check health of both tools in parallel
    const [serverInventoryHealth, cidrToolHealth] = await Promise.allSettled([
      axios.get(`${serverInventoryUrl}/health`, { timeout: 10000 }),
      axios.get(`${cidrToolUrl}/health`, { timeout: 10000 })
    ]);
    
    const healthStatus = {
      timestamp: new Date().toISOString(),
      serverInventory: {
        url: serverInventoryUrl,
        status: serverInventoryHealth.status === 'fulfilled' ? 'healthy' : 'unhealthy',
        responseTime: serverInventoryHealth.status === 'fulfilled' ? 
          serverInventoryHealth.value.headers['x-response-time'] || 'unknown' : null,
        error: serverInventoryHealth.status === 'rejected' ? serverInventoryHealth.reason.message : null
      },
      cidrTool: {
        url: cidrToolUrl,
        status: cidrToolHealth.status === 'fulfilled' ? 'healthy' : 'unhealthy',
        responseTime: cidrToolHealth.status === 'fulfilled' ? 
          cidrToolHealth.value.headers['x-response-time'] || 'unknown' : null,
        error: cidrToolHealth.status === 'rejected' ? cidrToolHealth.reason.message : null
      },
      overall: {
        status: (serverInventoryHealth.status === 'fulfilled' && cidrToolHealth.status === 'fulfilled') ? 
          'healthy' : 'degraded',
        healthyServices: [
          serverInventoryHealth.status === 'fulfilled' ? 'serverInventory' : null,
          cidrToolHealth.status === 'fulfilled' ? 'cidrTool' : null
        ].filter(Boolean)
      }
    };
    
    res.json({
      success: true,
      data: healthStatus,
      message: 'Health check completed'
    });
    
  } catch (error) {
    logger.error('Error checking external tools health:', error);
    next(error);
  }
});

module.exports = router;