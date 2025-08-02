const express = require('express');
const { query, body, validationResult } = require('express-validator');
const awsService = require('../services/awsService');
const gcpService = require('../services/gcpService');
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
 * @route   GET /api/costs/aws
 * @desc    Get AWS cost data
 * @access  Public
 */
router.get('/aws', [
  query('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  query('tags').optional().isString().withMessage('Tags must be a JSON string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/costs/aws - Fetching AWS cost data');
    
    const { startDate, endDate, tags: tagsString } = req.query;
    
    let tags = {};
    if (tagsString) {
      try {
        tags = JSON.parse(tagsString);
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid tags format. Must be valid JSON.'
        });
      }
    }
    
    const costData = await awsService.getCostData(startDate, endDate, tags);
    
    res.json({
      success: true,
      data: costData,
      message: 'AWS cost data fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/costs/gcp
 * @desc    Get GCP cost data
 * @access  Public
 */
router.get('/gcp', [
  query('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  query('projectId').optional().isString().withMessage('Project ID must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/costs/gcp - Fetching GCP cost data');
    
    const { startDate, endDate, projectId } = req.query;
    
    const costData = await gcpService.getCostData(startDate, endDate, projectId);
    
    res.json({
      success: true,
      data: costData,
      message: 'GCP cost data fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/costs/azure
 * @desc    Get Azure cost data
 * @access  Public
 */
router.get('/azure', [
  query('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  query('subscriptionId').optional().isString().withMessage('Subscription ID must be a string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/costs/azure - Fetching Azure cost data');
    
    const { startDate, endDate, subscriptionId } = req.query;
    
    const costData = await azureService.getCostData(startDate, endDate, subscriptionId);
    
    res.json({
      success: true,
      data: costData,
      message: 'Azure cost data fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/costs/combined
 * @desc    Get combined cost data from all cloud providers
 * @access  Public
 */
router.get('/combined', [
  query('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/costs/combined - Fetching combined cost data');
    
    const { startDate, endDate } = req.query;
    
    // Fetch cost data from all providers in parallel
    const [awsCosts, gcpCosts, azureCosts] = await Promise.allSettled([
      awsService.getCostData(startDate, endDate),
      gcpService.getCostData(startDate, endDate),
      azureService.getCostData(startDate, endDate)
    ]);
    
    const combinedData = {
      timePeriod: {
        start: startDate,
        end: endDate
      },
      providers: {
        aws: awsCosts.status === 'fulfilled' ? awsCosts.value : { error: 'Failed to fetch AWS costs' },
        gcp: gcpCosts.status === 'fulfilled' ? gcpCosts.value : { error: 'Failed to fetch GCP costs' },
        azure: azureCosts.status === 'fulfilled' ? azureCosts.value : { error: 'Failed to fetch Azure costs' }
      },
      summary: {
        totalCost: 0,
        currency: 'USD',
        providerBreakdown: {}
      }
    };
    
    // Calculate total costs
    let totalCost = 0;
    
    if (awsCosts.status === 'fulfilled') {
      const awsCost = parseFloat(awsCosts.value.totalCost) || 0;
      combinedData.summary.providerBreakdown.aws = awsCost;
      totalCost += awsCost;
    }
    
    if (gcpCosts.status === 'fulfilled') {
      const gcpCost = parseFloat(gcpCosts.value.totalCost) || 0;
      combinedData.summary.providerBreakdown.gcp = gcpCost;
      totalCost += gcpCost;
    }
    
    if (azureCosts.status === 'fulfilled') {
      const azureCost = parseFloat(azureCosts.value.totalCost) || 0;
      combinedData.summary.providerBreakdown.azure = azureCost;
      totalCost += azureCost;
    }
    
    combinedData.summary.totalCost = totalCost.toFixed(2);
    
    res.json({
      success: true,
      data: combinedData,
      message: 'Combined cost data fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/costs/analysis
 * @desc    Get detailed cost analysis with filters
 * @access  Public
 */
router.post('/analysis', [
  body('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  body('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  body('providers').optional().isArray().withMessage('Providers must be an array'),
  body('tags').optional().isObject().withMessage('Tags must be an object'),
  body('groupBy').optional().isIn(['service', 'region', 'resource']).withMessage('Group by must be service, region, or resource'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('POST /api/costs/analysis - Performing cost analysis');
    
    const { 
      startDate, 
      endDate, 
      providers = ['aws', 'gcp', 'azure'], 
      tags = {}, 
      groupBy = 'service' 
    } = req.body;
    
    const analysisResults = {
      timePeriod: { start: startDate, end: endDate },
      filters: { providers, tags, groupBy },
      results: {},
      summary: {
        totalCost: 0,
        currency: 'USD',
        providerBreakdown: {}
      }
    };
    
    // Fetch cost data for each provider
    for (const provider of providers) {
      try {
        let costData;
        
        switch (provider) {
          case 'aws':
            costData = await awsService.getCostData(startDate, endDate, tags);
            break;
          case 'gcp':
            costData = await gcpService.getCostData(startDate, endDate);
            break;
          case 'azure':
            costData = await azureService.getCostData(startDate, endDate);
            break;
          default:
            continue;
        }
        
        analysisResults.results[provider] = costData;
        
        // Add to summary
        const providerCost = parseFloat(costData.totalCost) || 0;
        analysisResults.summary.providerBreakdown[provider] = providerCost;
        analysisResults.summary.totalCost += providerCost;
        
      } catch (error) {
        logger.error(`Error fetching ${provider} cost data:`, error);
        analysisResults.results[provider] = { error: error.message };
      }
    }
    
    analysisResults.summary.totalCost = analysisResults.summary.totalCost.toFixed(2);
    
    res.json({
      success: true,
      data: analysisResults,
      message: 'Cost analysis completed successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/costs/trends
 * @desc    Get cost trends over time
 * @access  Public
 */
router.get('/trends', [
  query('startDate').isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').isISO8601().withMessage('End date must be a valid ISO date'),
  query('granularity').optional().isIn(['daily', 'weekly', 'monthly']).withMessage('Granularity must be daily, weekly, or monthly'),
  query('providers').optional().isString().withMessage('Providers must be a JSON string'),
  validateRequest
], async (req, res, next) => {
  try {
    logger.info('GET /api/costs/trends - Fetching cost trends');
    
    const { startDate, endDate, granularity = 'monthly', providers: providersString } = req.query;
    
    let providers = ['aws', 'gcp', 'azure'];
    if (providersString) {
      try {
        providers = JSON.parse(providersString);
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid providers format. Must be valid JSON.'
        });
      }
    }
    
    const trendsData = {
      timePeriod: { start: startDate, end: endDate },
      granularity,
      providers,
      trends: {}
    };
    
    // For now, return a simplified trend structure
    // In a real implementation, you would fetch historical data
    trendsData.trends = {
      aws: {
        trend: 'increasing',
        changePercent: 5.2,
        monthlyAverage: 1250.50
      },
      gcp: {
        trend: 'stable',
        changePercent: 0.8,
        monthlyAverage: 890.30
      },
      azure: {
        trend: 'decreasing',
        changePercent: -2.1,
        monthlyAverage: 675.20
      }
    };
    
    res.json({
      success: true,
      data: trendsData,
      message: 'Cost trends fetched successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;