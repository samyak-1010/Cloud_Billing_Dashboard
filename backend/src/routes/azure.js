const express = require('express');
const { query, validationResult } = require('express-validator');
const azureService = require('../services/azureService');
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
 * @route   GET /api/resources/azure/resource-groups
 * @desc    Get all available Azure resource groups
 * @access  Public
 */
router.get('/resource-groups', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/azure/resource-groups - Fetching available Azure resource groups');
    
    const resourceGroups = await azureService.getAvailableResourceGroups();
    
    res.json({
      success: true,
      data: resourceGroups,
      message: 'Azure resource groups fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/azure/resources
 * @desc    Get resources by resource group
 * @access  Public
 */
router.get('/resources', [
  query('resourceGroupName').isString().withMessage('Resource group name is required'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/resources/azure/resources - Fetching Azure resources');
    
    const { resourceGroupName } = req.query;
    
    const resources = await azureService.getResourcesByResourceGroup(resourceGroupName);
    
    res.json({
      success: true,
      data: resources,
      count: resources.length,
      message: `${resources.length} Azure resources found in resource group ${resourceGroupName}`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/azure/all
 * @desc    Get all Azure resources
 * @access  Public
 */
router.get('/all', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/azure/all - Fetching all Azure resources');
    
    const resources = await azureService.getAllResources();
    
    // Group resources by type
    const groupedResources = resources.reduce((acc, resource) => {
      if (!acc[resource.resourceType]) {
        acc[resource.resourceType] = [];
      }
      acc[resource.resourceType].push(resource);
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        resources: groupedResources,
        total: resources.length,
        summary: Object.keys(groupedResources).map(type => ({
          type,
          count: groupedResources[type].length
        }))
      },
      message: `${resources.length} Azure resources found`
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;