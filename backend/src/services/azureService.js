const { ResourceManagementClient } = require('@azure/arm-resources');
const { ConsumptionManagementClient } = require('@azure/arm-consumption');
const { loginWithServicePrincipalSecret } = require('@azure/ms-rest-nodeauth');
const logger = require('../utils/logger');

class AzureService {
  constructor() {
    this.subscriptionId = process.env.AZURE_SUBSCRIPTION_ID;
    this.tenantId = process.env.AZURE_TENANT_ID;
    this.clientId = process.env.AZURE_CLIENT_ID;
    this.clientSecret = process.env.AZURE_CLIENT_SECRET;
  }

  /**
   * Authenticate with Azure
   */
  async authenticate() {
    try {
      if (!this.credentials) {
        this.credentials = await loginWithServicePrincipalSecret(
          this.clientId,
          this.clientSecret,
          this.tenantId
        );
      }
      return this.credentials;
    } catch (error) {
      logger.error('Error authenticating with Azure:', error);
      throw error;
    }
  }

  /**
   * Get resource management client
   */
  async getResourceClient() {
    const credentials = await this.authenticate();
    return new ResourceManagementClient(credentials, this.subscriptionId);
  }

  /**
   * Get consumption management client
   */
  async getConsumptionClient() {
    const credentials = await this.authenticate();
    return new ConsumptionManagementClient(credentials, this.subscriptionId);
  }

  /**
   * Fetch all available resource groups
   */
  async getAvailableResourceGroups() {
    try {
      logger.info('Fetching available Azure resource groups');
      
      const resourceClient = await this.getResourceClient();
      const resourceGroups = [];
      
      for await (const group of resourceClient.resourceGroups.list()) {
        resourceGroups.push({
          id: group.id,
          name: group.name,
          location: group.location,
          tags: group.tags,
          properties: group.properties
        });
      }
      
      logger.info(`Found ${resourceGroups.length} Azure resource groups`);
      return resourceGroups;
      
    } catch (error) {
      logger.error('Error fetching Azure resource groups:', error);
      throw error;
    }
  }

  /**
   * Fetch all resources in a resource group
   */
  async getResourcesByResourceGroup(resourceGroupName) {
    try {
      logger.info(`Fetching Azure resources in resource group ${resourceGroupName}`);
      
      const resourceClient = await this.getResourceClient();
      const resources = [];
      
      for await (const resource of resourceClient.resources.listByResourceGroup(resourceGroupName)) {
        resources.push({
          id: resource.id,
          name: resource.name,
          type: resource.type,
          location: resource.location,
          tags: resource.tags,
          properties: resource.properties,
          sku: resource.sku,
          kind: resource.kind,
          resourceType: this._getResourceType(resource.type)
        });
      }
      
      logger.info(`Found ${resources.length} resources in resource group ${resourceGroupName}`);
      return resources;
      
    } catch (error) {
      logger.error('Error fetching Azure resources:', error);
      throw error;
    }
  }

  /**
   * Fetch cost data for Azure resources
   */
  async getCostData(startDate, endDate, subscriptionId = this.subscriptionId) {
    try {
      logger.info(`Fetching Azure cost data for subscription ${subscriptionId} from ${startDate} to ${endDate}`);
      
      // This is a placeholder implementation
      // In a real implementation, you would use the Consumption Management API
      const mockCostData = {
        timePeriod: {
          start: startDate,
          end: endDate
        },
        totalCost: '875.30',
        currency: 'USD',
        services: [
          {
            service: 'Virtual Machines',
            cost: '450.75',
            unit: 'USD'
          },
          {
            service: 'Storage',
            cost: '125.25',
            unit: 'USD'
          },
          {
            service: 'SQL Database',
            cost: '299.30',
            unit: 'USD'
          }
        ]
      };
      
      logger.info('Azure cost data fetched successfully');
      return mockCostData;
      
    } catch (error) {
      logger.error('Error fetching Azure cost data:', error);
      throw error;
    }
  }

  /**
   * Fetch all Azure resources
   */
  async getAllResources() {
    try {
      logger.info('Fetching all Azure resources');
      
      const resourceGroups = await this.getAvailableResourceGroups();
      const allResources = [];
      
      for (const resourceGroup of resourceGroups) {
        try {
          const resources = await this.getResourcesByResourceGroup(resourceGroup.name);
          allResources.push(...resources);
        } catch (error) {
          logger.warn(`Failed to fetch resources for resource group ${resourceGroup.name}:`, error.message);
        }
      }
      
      logger.info(`Total Azure resources found: ${allResources.length}`);
      return allResources;
      
    } catch (error) {
      logger.error('Error fetching all Azure resources:', error);
      throw error;
    }
  }

  /**
   * Helper method to determine resource type from Azure resource type
   */
  _getResourceType(azureType) {
    const typeMap = {
      'Microsoft.Compute/virtualMachines': 'VM',
      'Microsoft.Storage/storageAccounts': 'Storage',
      'Microsoft.Sql/servers': 'SQL',
      'Microsoft.Network/virtualNetworks': 'Network',
      'Microsoft.Network/networkInterfaces': 'NetworkInterface',
      'Microsoft.Compute/disks': 'Disk'
    };
    
    return typeMap[azureType] || 'Unknown';
  }
}

module.exports = new AzureService();