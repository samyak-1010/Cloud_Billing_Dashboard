import axios from 'axios';
import { CloudResource, DashboardStats, SearchFilters, ServerInventoryItem, CIDRBlock, Tag } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
);

// Dashboard APIs
export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

// Resource APIs
export const fetchResources = async (filters?: Partial<SearchFilters>): Promise<CloudResource[]> => {
  const response = await api.post('/resources/search', filters);
  return response.data;
};

export const fetchResourcesByTag = async (tags: Tag[]): Promise<CloudResource[]> => {
  const response = await api.post('/resources/search', { tags });
  return response.data;
};

// AWS APIs
export const fetchAWSResources = async (tags?: Tag[]): Promise<CloudResource[]> => {
  const response = await api.post('/aws/resources', { tags });
  return response.data;
};

export const fetchAWSCosts = async (resourceIds: string[]): Promise<any> => {
  const response = await api.post('/aws/costs', { resource_ids: resourceIds });
  return response.data;
};

export const fetchAWSTags = async (): Promise<Tag[]> => {
  const response = await api.get('/aws/tags');
  return response.data.tags;
};

// GCP APIs
export const fetchGCPResources = async (tags?: Tag[]): Promise<CloudResource[]> => {
  const response = await api.post('/gcp/resources', { tags });
  return response.data;
};

export const fetchGCPCosts = async (projectId: string): Promise<any> => {
  const response = await api.get(`/gcp/costs/${projectId}`);
  return response.data;
};

export const fetchGCPProjects = async (): Promise<any[]> => {
  const response = await api.get('/gcp/projects');
  return response.data;
};

// Azure APIs
export const fetchAzureResources = async (tags?: Tag[]): Promise<CloudResource[]> => {
  const response = await api.post('/azure/resources', { tags });
  return response.data;
};

export const fetchAzureCosts = async (subscriptionId: string): Promise<any> => {
  const response = await api.get(`/azure/costs/${subscriptionId}`);
  return response.data;
};

export const fetchAzureTags = async (): Promise<Tag[]> => {
  const response = await api.get('/azure/tags');
  return response.data.tags;
};

// Server Inventory APIs
export const fetchServerInventory = async (): Promise<ServerInventoryItem[]> => {
  const response = await api.get('/server-inventory');
  return response.data;
};

export const fetchServerInventoryByFilters = async (filters: any): Promise<ServerInventoryItem[]> => {
  const response = await api.post('/server-inventory/search', filters);
  return response.data;
};

// CIDR Tool APIs
export const fetchCIDRBlocks = async (): Promise<CIDRBlock[]> => {
  const response = await api.get('/cidr');
  return response.data;
};

export const fetchCIDRByProvider = async (provider: string): Promise<CIDRBlock[]> => {
  const response = await api.get(`/cidr/provider/${provider}`);
  return response.data;
};

// Cost Analysis APIs
export const fetchCostAnalysis = async (filters: any): Promise<any> => {
  const response = await api.post('/costs/analysis', filters);
  return response.data;
};

export const fetchCostTrends = async (period: string): Promise<any> => {
  const response = await api.get(`/costs/trends?period=${period}`);
  return response.data;
};

// Health Check APIs
export const fetchHealthStatus = async (): Promise<any> => {
  const response = await api.get('/dashboard/health');
  return response.data;
};

export default api;