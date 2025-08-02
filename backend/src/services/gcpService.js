const { ResourceManager } = require('@google-cloud/resource-manager');
const { Compute } = require('@google-cloud/compute');
const { CloudBilling } = require('@google-cloud/billing');
const logger = require('../utils/logger');

class GCPService {
  constructor() {
    this.resourceManager = new ResourceManager();
    this.compute = new Compute();
    this.billing = new CloudBilling();
    this.projectId = process.env.GCP_PROJECT_ID;
  }

  /**
   * Fetch all available projects in GCP
   */
  async getAvailableProjects() {
    try {
      logger.info('Fetching available GCP projects');
      
      const [projects] = await this.resourceManager.getProjects();
      
      const result = projects.map(project => ({
        projectId: project.projectId,
        name: project.name,
        displayName: project.displayName,
        state: project.state,
        createTime: project.createTime
      }));
      
      logger.info(`Found ${result.length} GCP projects`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching GCP projects:', error);
      throw error;
    }
  }

  /**
   * Fetch Compute Engine instances
   */
  async getComputeInstances(projectId = this.projectId, zone = 'us-central1-a') {
    try {
      logger.info(`Fetching GCP Compute instances for project ${projectId}`);
      
      const [instances] = await this.compute.zone(zone).getVMs();
      
      const result = instances.map(instance => ({
        id: instance.id,
        name: instance.name,
        status: instance.status,
        machineType: instance.machineType.split('/').pop(),
        zone: instance.zone.split('/').pop(),
        networkInterfaces: instance.networkInterfaces,
        disks: instance.disks,
        metadata: instance.metadata,
        labels: instance.labels,
        resourceType: 'Compute'
      }));
      
      logger.info(`Found ${result.length} Compute instances`);
      return result;
      
    } catch (error) {
      logger.error('Error fetching GCP Compute instances:', error);
      throw error;
    }
  }

  /**
   * Fetch cost data for GCP resources
   */
  async getCostData(startDate, endDate, projectId = this.projectId) {
    try {
      logger.info(`Fetching GCP cost data for project ${projectId} from ${startDate} to ${endDate}`);
      
      // This is a placeholder implementation
      // In a real implementation, you would use the Cloud Billing API
      const mockCostData = {
        timePeriod: {
          start: startDate,
          end: endDate
        },
        totalCost: '1250.75',
        currency: 'USD',
        services: [
          {
            service: 'Compute Engine',
            cost: '850.25',
            unit: 'USD'
          },
          {
            service: 'Cloud Storage',
            cost: '125.50',
            unit: 'USD'
          },
          {
            service: 'Cloud SQL',
            cost: '275.00',
            unit: 'USD'
          }
        ]
      };
      
      logger.info('GCP cost data fetched successfully');
      return mockCostData;
      
    } catch (error) {
      logger.error('Error fetching GCP cost data:', error);
      throw error;
    }
  }

  /**
   * Fetch all GCP resources
   */
  async getAllResources(projectId = this.projectId) {
    try {
      logger.info(`Fetching all GCP resources for project ${projectId}`);
      
      const [computeInstances] = await Promise.all([
        this.getComputeInstances(projectId)
      ]);
      
      const allResources = [
        ...computeInstances
      ];
      
      logger.info(`Total GCP resources found: ${allResources.length}`);
      return allResources;
      
    } catch (error) {
      logger.error('Error fetching all GCP resources:', error);
      throw error;
    }
  }
}

module.exports = new GCPService();