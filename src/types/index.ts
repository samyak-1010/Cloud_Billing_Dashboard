export interface CloudProvider {
  id: string;
  name: string;
  type: 'aws' | 'gcp' | 'azure';
  enabled: boolean;
}

export interface Tag {
  key: string;
  value: string;
}

export interface CloudResource {
  id: string;
  name: string;
  type: string;
  provider: 'aws' | 'gcp' | 'azure';
  region: string;
  tags: Tag[];
  status: 'running' | 'stopped' | 'terminated' | 'pending';
  createdAt: string;
  cost?: CostData;
}

export interface CostData {
  amount: number;
  currency: string;
  period: 'daily' | 'weekly' | 'monthly';
  lastUpdated: string;
}

export interface ServerInventoryItem {
  id: string;
  hostname: string;
  ipAddress: string;
  os: string;
  cpu: string;
  memory: string;
  storage: string;
  environment: string;
  owner: string;
  status: 'active' | 'inactive';
}

export interface CIDRBlock {
  id: string;
  cidr: string;
  description: string;
  vpcId?: string;
  provider: 'aws' | 'gcp' | 'azure';
  region: string;
  allocation: number;
  used: number;
  available: number;
}

export interface SearchFilters {
  tags: Tag[];
  providers: string[];
  resourceTypes: string[];
  dateRange: {
    start: string;
    end: string;
  };
}

export interface DashboardStats {
  totalResources: number;
  totalCost: number;
  resourcesByProvider: {
    aws: number;
    gcp: number;
    azure: number;
  };
  costTrend: {
    date: string;
    amount: number;
  }[];
}