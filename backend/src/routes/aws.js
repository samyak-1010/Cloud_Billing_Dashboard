const express = require('express');
const { body, query, validationResult } = require('express-validator');
const awsService = require('../services/awsService');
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
 * @route   GET /api/resources/aws/tags
 * @desc    Get all available AWS tags
 * @access  Public
 */
router.get('/tags', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/tags - Fetching available AWS tags');
    
    const tags = await awsService.getAvailableTags();
    
    res.json({
      success: true,
      data: tags,
      message: 'AWS tags fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/aws/instances
 * @desc    Get EC2 instances by tags
 * @access  Public
 */
router.get('/instances', [
  query('tags').optional().isString().withMessage('Tags must be a JSON string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/instances - Fetching EC2 instances');
    
    let tags = {};
    if (req.query.tags) {
      try {
        tags = JSON.parse(req.query.tags);
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid tags format. Must be valid JSON.'
        });
      }
    }
    
    const instances = await awsService.getEC2Instances(tags);
    
    res.json({
      success: true,
      data: instances,
      count: instances.length,
      message: `${instances.length} EC2 instances found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/aws/rds
 * @desc    Get RDS instances
 * @access  Public
 */
router.get('/rds', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/rds - Fetching RDS instances');
    
    const instances = await awsService.getRDSInstances();
    
    res.json({
      success: true,
      data: instances,
      count: instances.length,
      message: `${instances.length} RDS instances found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/aws/s3
 * @desc    Get S3 buckets
 * @access  Public
 */
router.get('/s3', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/s3 - Fetching S3 buckets');
    
    const buckets = await awsService.getS3Buckets();
    
    res.json({
      success: true,
      data: buckets,
      count: buckets.length,
      message: `${buckets.length} S3 buckets found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/aws/lambda
 * @desc    Get Lambda functions
 * @access  Public
 */
router.get('/lambda', async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/lambda - Fetching Lambda functions');
    
    const functions = await awsService.getLambdaFunctions();
    
    res.json({
      success: true,
      data: functions,
      count: functions.length,
      message: `${functions.length} Lambda functions found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/resources/aws/all
 * @desc    Get all AWS resources by tags
 * @access  Public
 */
router.get('/all', [
  query('tags').optional().isString().withMessage('Tags must be a JSON string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/resources/aws/all - Fetching all AWS resources');
    
    let tags = {};
    if (req.query.tags) {
      try {
        tags = JSON.parse(req.query.tags);
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid tags format. Must be valid JSON.'
        });
      }
    }
    
    const resources = await awsService.getAllResources(tags);
    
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
      message: `${resources.length} AWS resources found`
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/resources/aws/search
 * @desc    Search AWS resources with complex filters
 * @access  Public
 */
router.post('/search', [
  body('tags').optional().isObject().withMessage('Tags must be an object'),
  body('resourceTypes').optional().isArray().withMessage('Resource types must be an array'),
  body('regions').optional().isArray().withMessage('Regions must be an array'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('POST /api/resources/aws/search - Searching AWS resources');
    
    const { tags = {}, resourceTypes = [], regions = [] } = req.body;
    
    // For now, we'll fetch all resources and filter by type
    const allResources = await awsService.getAllResources(tags);
    
    let filteredResources = allResources;
    
    // Filter by resource type if specified
    if (resourceTypes.length > 0) {
      filteredResources = filteredResources.filter(resource => 
        resourceTypes.includes(resource.resourceType)
      );
    }
    
    // Filter by region if specified (for resources that have region info)
    if (regions.length > 0) {
      filteredResources = filteredResources.filter(resource => {
        if (resource.availabilityZone) {
          return regions.some(region => 
            resource.availabilityZone.startsWith(region)
          );
        }
        return true; // Include resources without region info
      });
    }
    
    res.json({
      success: true,
      data: {
        resources: filteredResources,
        total: filteredResources.length,
        filters: {
          tags,
          resourceTypes,
          regions
        }
      },
      message: `${filteredResources.length} AWS resources found with applied filters`
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;