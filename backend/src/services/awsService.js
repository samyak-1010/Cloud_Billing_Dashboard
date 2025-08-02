const AWS = require('aws-sdk');
const logger = require('../utils/logger');

class AWSService {
  constructor() {
    this.ec2 = new AWS.EC2({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.costExplorer = new AWS.CostExplorer({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.rds = new AWS.RDS({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.s3 = new AWS.S3({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.elasticache = new AWS.ElastiCache({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.lambda = new AWS.Lambda({
      region: process.env.AWS_REGION || 'us-east-1'
    });
  }

  /**
   * Fetch all available tags in AWS environment
   */
  async getAvailableTags() {
    try {
      logger.info('Fetching available AWS tags');
      
      const params = {
        MaxResults: 1000
      };
      
      const tags = await this.ec2.describeTags(params).promise();
      
      // Group tags by key
      const tagGroups = {};
      tags.Tags.forEach(tag => {
        if (!tagGroups[tag.Key]) {
          tagGroups[tag.Key] = new Set();
        }
        tagGroups[tag.Key].add(tag.Value);
      });
      
      // Convert sets to arrays
      const result = {};
      Object.keys(tagGroups).forEach(key => {
        result[key] = Array.from(tagGroups[key]);
      });
      
      logger.info(`Found ${Object.keys(result).length} unique tag keys`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching AWS tags:', error);
      throw error;
    }
  }

  /**
   * Fetch EC2 instances by tags
   */
  async getEC2Instances(tags = {}) {
    try {
      logger.info('Fetching EC2 instances with tags:', tags);
      
      const filters = [];
      
      // Add tag filters
      Object.entries(tags).forEach(([key, value]) => {
        filters.push({
          Name: `tag:${key}`,
          Values: Array.isArray(value) ? value : [value]
        });
      });
      
      const params = {
        Filters: filters,
        MaxResults: 1000
      };
      
      const instances = await this.ec2.describeInstances(params).promise();
      
      const result = [];
      instances.Reservations.forEach(reservation => {
        reservation.Instances.forEach(instance => {
          const instanceData = {
            id: instance.InstanceId,
            type: instance.InstanceType,
            state: instance.State.Name,
            launchTime: instance.LaunchTime,
            platform: instance.Platform,
            privateIp: instance.PrivateIpAddress,
            publicIp: instance.PublicIpAddress,
            vpcId: instance.VpcId,
            subnetId: instance.SubnetId,
            availabilityZone: instance.Placement.AvailabilityZone,
            tags: this._formatTags(instance.Tags),
            resourceType: 'EC2'
          };
          result.push(instanceData);
        });
      });
      
      logger.info(`Found ${result.length} EC2 instances`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching EC2 instances:', error);
      throw error;
    }
  }

  /**
   * Fetch RDS instances by tags
   */
  async getRDSInstances(tags = {}) {
    try {
      logger.info('Fetching RDS instances with tags:', tags);
      
      const params = {
        MaxRecords: 100
      };
      
      const instances = await this.rds.describeDBInstances(params).promise();
      
      // Filter by tags if provided
      let result = instances.DBInstances.map(instance => ({
        id: instance.DBInstanceIdentifier,
        engine: instance.Engine,
        engineVersion: instance.EngineVersion,
        instanceClass: instance.DBInstanceClass,
        status: instance.DBInstanceStatus,
        endpoint: instance.Endpoint?.Address,
        port: instance.Endpoint?.Port,
        availabilityZone: instance.AvailabilityZone,
        multiAZ: instance.MultiAZ,
        allocatedStorage: instance.AllocatedStorage,
        storageType: instance.StorageType,
        resourceType: 'RDS'
      }));
      
      // Note: RDS doesn't support tag filtering in describeDBInstances
      // You would need to use describeTags separately and filter
      
      logger.info(`Found ${result.length} RDS instances`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching RDS instances:', error);
      throw error;
    }
  }

  /**
   * Fetch S3 buckets
   */
  async getS3Buckets(tags = {}) {
    try {
      logger.info('Fetching S3 buckets');
      
      const buckets = await this.s3.listBuckets().promise();
      
      const result = [];
      
      for (const bucket of buckets.Buckets) {
        try {
          const location = await this.s3.getBucketLocation({ Bucket: bucket.Name }).promise();
          const versioning = await this.s3.getBucketVersioning({ Bucket: bucket.Name }).promise();
          
          result.push({
            id: bucket.Name,
            creationDate: bucket.CreationDate,
            location: location.LocationConstraint || 'us-east-1',
            versioning: versioning.Status || 'Disabled',
            resourceType: 'S3'
          });
        } catch (error) {
          logger.warn(`Could not fetch details for bucket ${bucket.Name}:`, error.message);
        }
      }
      
      logger.info(`Found ${result.length} S3 buckets`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching S3 buckets:', error);
      throw error;
    }
  }

  /**
   * Fetch Lambda functions
   */
  async getLambdaFunctions(tags = {}) {
    try {
      logger.info('Fetching Lambda functions');
      
      const params = {
        MaxItems: 1000
      };
      
      const functions = await this.lambda.listFunctions(params).promise();
      
      const result = functions.Functions.map(func => ({
        id: func.FunctionName,
        runtime: func.Runtime,
        handler: func.Handler,
        codeSize: func.CodeSize,
        description: func.Description,
        timeout: func.Timeout,
        memorySize: func.MemorySize,
        lastModified: func.LastModified,
        resourceType: 'Lambda'
      }));
      
      logger.info(`Found ${result.length} Lambda functions`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching Lambda functions:', error);
      throw error;
    }
  }

  /**
   * Fetch cost data for resources
   */
  async getCostData(startDate, endDate, tags = {}) {
    try {
      logger.info('Fetching AWS cost data from', startDate, 'to', endDate);
      
      const params = {
        TimePeriod: {
          Start: startDate,
          End: endDate
        },
        Granularity: 'MONTHLY',
        Metrics: ['UnblendedCost'],
        GroupBy: [
          {
            Type: 'DIMENSION',
            Key: 'SERVICE'
          }
        ]
      };
      
      // Add tag filters if provided
      if (Object.keys(tags).length > 0) {
        params.Filter = {
          Tags: {
            Key: Object.keys(tags)[0],
            Values: Array.isArray(Object.values(tags)[0]) ? Object.values(tags)[0] : [Object.values(tags)[0]]
          }
        };
      }
      
      const costData = await this.costExplorer.getCostAndUsage(params).promise();
      
      const result = {
        timePeriod: costData.TimePeriod,
        totalCost: costData.ResultsByTime[0]?.Total?.UnblendedCost?.Amount || '0',
        currency: costData.ResultsByTime[0]?.Total?.UnblendedCost?.Unit || 'USD',
        services: costData.ResultsByTime[0]?.Groups?.map(group => ({
          service: group.Keys[0],
          cost: group.Metrics.UnblendedCost.Amount,
          unit: group.Metrics.UnblendedCost.Unit
        })) || []
      };
      
      logger.info('Cost data fetched successfully');
      return result;
      
    } catch (error) {
      logger.error('Error fetching AWS cost data:', error);
      throw error;
    }
  }

  /**
   * Fetch all resources by tags
   */
  async getAllResources(tags = {}) {
    try {
      logger.info('Fetching all AWS resources with tags:', tags);
      
      const [ec2Instances, rdsInstances, s3Buckets, lambdaFunctions] = await Promise.all([
        this.getEC2Instances(tags),
        this.getRDSInstances(tags),
        this.getS3Buckets(tags),
        this.getLambdaFunctions(tags)
      ]);
      
      const allResources = [
        ...ec2Instances,
        ...rdsInstances,
        ...s3Buckets,
        ...lambdaFunctions
      ];
      
      logger.info(`Total resources found: ${allResources.length}`);
      return allResources;
      
    } catch (error) {
      logger.error('Error fetching all AWS resources:', error);
      throw error;
    }
  }

  /**
   * Helper method to format tags
   */
  _formatTags(tags) {
    if (!tags) return {};
    
    const formatted = {};
    tags.forEach(tag => {
      formatted[tag.Key] = tag.Value;
    });
    return formatted;
  }
}

module.exports = new AWSService();