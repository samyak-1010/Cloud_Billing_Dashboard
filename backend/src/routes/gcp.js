const express = require('express');
const { query, validationResult } = require('express-validator');
const gcpService = require('../services/gcpService');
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
 * @route   GET /api/resources/gcp/projects
 * @desc    Get all available GCP projects
 * @access  Public
 */
router.get('/projects', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/gcp/projects - Fetching available GCP projects');
    
    const projects = await gcpService.getAvailableProjects();
    
    res.json({
      success: true,
      data: projects,
      message: 'GCP projects fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/gcp/instances
 * @desc    Get Compute Engine instances
 * @access  Public
 */
router.get('/instances', [
  query('projectId').optional().isString().withMessage('Project ID must be a string'),
  query('zone').optional().isString().withMessage('Zone must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/resources/gcp/instances - Fetching Compute Engine instances');
    
    const { projectId, zone } = req.query;
    
    const instances = await gcpService.getComputeInstances(projectId, zone);
    
    res.json({
      success: true,
      data: instances,
      count: instances.length,
      message: `${instances.length} Compute Engine instances found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/gcp/all
 * @desc    Get all GCP resources
 * @access  Public
 */
router.get('/all', [
  query('projectId').optional().isString().withMessage('Project ID must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/resources/gcp/all - Fetching all GCP resources');
    
    const { projectId } = req.query;
    
    const resources = await gcpService.getAllResources(projectId);
    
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
      message: `${resources.length} GCP resources found`
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;