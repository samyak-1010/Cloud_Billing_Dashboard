import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle different error types
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          localStorage.removeItem('authToken');
          window.location.href = '/login';
          break;
        case 403:
          toast.error('Access denied. You do not have permission to perform this action.');
          break;
        case 404:
          toast.error('Resource not found.');
          break;
        case 429:
          toast.error('Too many requests. Please try again later.');
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(data?.error || 'An error occurred. Please try again.');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection and try again.');
    } else {
      // Other error
      toast.error('An unexpected error occurred. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

// API methods
export const resourcesAPI = {
  // AWS Resources
  getAWSTags: () => api.get('/resources/aws/tags'),
  getAWSInstances: (tags) => api.get('/resources/aws/instances', { params: { tags: JSON.stringify(tags) } }),
  getAWSRDS: () => api.get('/resources/aws/rds'),
  getAWSS3: () => api.get('/resources/aws/s3'),
  getAWSLambda: () => api.get('/resources/aws/lambda'),
  getAllAWS: (tags) => api.get('/resources/aws/all', { params: { tags: JSON.stringify(tags) } }),
  searchAWS: (filters) => api.post('/resources/aws/search', filters),

  // GCP Resources
  getGCPProjects: () => api.get('/resources/gcp/projects'),
  getGCPInstances: (projectId, zone) => api.get('/resources/gcp/instances', { params: { projectId, zone } }),
  getAllGCP: (projectId) => api.get('/resources/gcp/all', { params: { projectId } }),

  // Azure Resources
  getAzureResourceGroups: () => api.get('/resources/azure/resource-groups'),
  getAzureResources: (resourceGroupName) => api.get('/resources/azure/resources', { params: { resourceGroupName } }),
  getAllAzure: () => api.get('/resources/azure/all'),
};

export const costsAPI = {
  getAWSCosts: (startDate, endDate, tags) => 
    api.get('/costs/aws', { params: { startDate, endDate, tags: JSON.stringify(tags) } }),
  getGCPCosts: (startDate, endDate, projectId) => 
    api.get('/costs/gcp', { params: { startDate, endDate, projectId } }),
  getAzureCosts: (startDate, endDate, subscriptionId) => 
    api.get('/costs/azure', { params: { startDate, endDate, subscriptionId } }),
  getCombinedCosts: (startDate, endDate) => 
    api.get('/costs/combined', { params: { startDate, endDate } }),
  getCostAnalysis: (filters) => api.post('/costs/analysis', filters),
  getCostTrends: (startDate, endDate, granularity, providers) => 
    api.get('/costs/trends', { params: { startDate, endDate, granularity, providers: JSON.stringify(providers) } }),
};

export const integrationAPI = {
  getServerInventory: (params) => api.get('/integration/server-inventory', { params }),
  getCIDRTool: (params) => api.get('/integration/cidr-tool', { params }),
  getCombinedData: (filters) => api.post('/integration/combined', filters),
  getHealth: () => api.get('/integration/health'),
};

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
};

export { api };