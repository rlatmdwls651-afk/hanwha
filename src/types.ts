export interface Process {
  id: string;
  name: string;
  targetTaktTime: number; // seconds per unit
  order: number;
}

export interface ProductionLog {
  id: string;
  processId: string;
  startTime: any;
  endTime: any | null;
  goodQty: number;
  badQty: number;
  downtimeMs: number;
  downtimeReason: string;
  status: 'running' | 'completed' | 'paused';
}

export interface OEEMetrics {
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}

export interface BottleneckAnalysis {
  processId: string;
  processName: string;
  accumulatedLossMs: number;
  lineStopImpactScore: number; // 0-100
  isCritical: boolean;
}

export interface DashboardData {
  processes: Process[];
  logs: ProductionLog[];
  metrics: Record<string, OEEMetrics>;
  bottlenecks: BottleneckAnalysis[];
}
