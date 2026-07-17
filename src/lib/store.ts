import { differenceInMilliseconds, startOfDay } from "date-fns";
import { BottleneckAnalysis, OEEMetrics, Process, ProductionLog } from "../types";

// Initial mock data
const INITIAL_PROCESSES: Process[] = [
  { id: "mixing", name: "원료 혼합 (Mixing)", targetTaktTime: 60, order: 1 },
  { id: "charging", name: "장약 충전 (Charging)", targetTaktTime: 45, order: 2 },
  { id: "packaging", name: "포장 및 검사 (Packaging)", targetTaktTime: 50, order: 3 },
];

export const calculateOEEMetrics = (logs: ProductionLog[], process: Process): OEEMetrics => {
  const processLogs = logs.filter((l) => l.processId === process.id && l.status === "completed");
  
  if (processLogs.length === 0) return { availability: 0, performance: 0, quality: 0, oee: 0 };

  // Total Time (Shift duration or sum of log durations)
  // For simplicity, we'll sum the durations of logs
  let totalOperatingTimeMs = 0;
  let totalDowntimeMs = 0;
  let totalGoodQty = 0;
  let totalBadQty = 0;

  processLogs.forEach((log) => {
    const duration = differenceInMilliseconds(new Date(log.endTime!), new Date(log.startTime));
    totalOperatingTimeMs += duration;
    totalDowntimeMs += log.downtimeMs;
    totalGoodQty += log.goodQty;
    totalBadQty += log.badQty;
  });

  const totalQty = totalGoodQty + totalBadQty;
  const netOperatingTimeMs = totalOperatingTimeMs - totalDowntimeMs;

  // Availability = (Total Time - Downtime) / Total Time
  const availability = totalOperatingTimeMs > 0 ? (netOperatingTimeMs / totalOperatingTimeMs) * 100 : 0;

  // Performance = (Target Time * Total Qty) / Net Operating Time
  // targetTaktTime is in seconds
  const idealTimeMs = totalQty * process.targetTaktTime * 1000;
  const performance = netOperatingTimeMs > 0 ? Math.min((idealTimeMs / netOperatingTimeMs) * 100, 100) : 0;

  // Quality = Good / Total
  const quality = totalQty > 0 ? (totalGoodQty / totalQty) * 100 : 100;

  const oee = (availability / 100) * (performance / 100) * (quality / 100) * 100;

  return {
    availability: Math.round(availability * 10) / 10,
    performance: Math.round(performance * 10) / 10,
    quality: Math.round(quality * 10) / 10,
    oee: Math.round(oee * 10) / 10,
  };
};

export const analyzeBottlenecks = (processes: Process[], logs: ProductionLog[]): BottleneckAnalysis[] => {
  return processes.map((p) => {
    const processLogs = logs.filter((l) => l.processId === p.id);
    const accumulatedLossMs = processLogs.reduce((acc, l) => acc + l.downtimeMs, 0);
    
    // Takt Time Loss
    let taktTimeLossMs = 0;
    processLogs.forEach(l => {
      if (l.status === 'completed') {
        const actualDuration = differenceInMilliseconds(new Date(l.endTime!), new Date(l.startTime));
        const expectedDuration = (l.goodQty + l.badQty) * p.targetTaktTime * 1000;
        if (actualDuration > expectedDuration) {
          taktTimeLossMs += (actualDuration - expectedDuration);
        }
      }
    });

    const totalLoss = accumulatedLossMs + taktTimeLossMs;
    
    // Impact Score Calculation (Simplified Pareto logic)
    // In a real scenario, this would check if following processes are idling
    const impactScore = Math.min((totalLoss / (3600000)) * 100, 100); // normalized to 1 hour loss

    return {
      processId: p.id,
      processName: p.name,
      accumulatedLossMs: totalLoss,
      lineStopImpactScore: Math.round(impactScore),
      isCritical: impactScore > 40,
    };
  });
};

export const getInitialData = () => {
  const savedLogs = localStorage.getItem("mcs_logs");
  return {
    processes: INITIAL_PROCESSES,
    logs: savedLogs ? JSON.parse(savedLogs) : [],
  };
};
