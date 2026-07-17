import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import { OEEMetrics, BottleneckAnalysis, Process } from '../types';
import { AlertTriangle, TrendingDown, Target, Zap, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardProps {
  processes: Process[];
  metrics: Record<string, OEEMetrics>;
  bottlenecks: BottleneckAnalysis[];
}

export function Dashboard({ processes, metrics, bottlenecks }: DashboardProps) {
  const chartData = processes.map(p => ({
    name: p.name.split(' ')[0],
    oee: metrics[p.id]?.oee || 0,
    availability: metrics[p.id]?.availability || 0,
    performance: metrics[p.id]?.performance || 0,
    quality: metrics[p.id]?.quality || 0,
  }));

  const criticalBottleneck = [...bottlenecks].sort((a, b) => b.lineStopImpactScore - a.lineStopImpactScore)[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Critical Status Banner */}
      {criticalBottleneck && criticalBottleneck.isCritical && (
        <div className="bg-red-50 border-2 border-red-100 p-4 rounded-2xl flex items-center gap-4 animate-bounce-subtle">
          <div className="bg-red-500 p-2 rounded-xl text-white">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="text-red-900 font-bold">심각한 병목 발생 경고</h4>
            <p className="text-red-700 text-sm">
              <span className="font-bold">[{criticalBottleneck.processName}]</span> 공정에서 전체 라인 가동 중지 위험이 감지되었습니다. 즉시 확인이 필요합니다.
            </p>
          </div>
          <button className="ml-auto bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
            상세 확인
          </button>
        </div>
      )}

      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '종합 설비 효율 (OEE)', value: Math.round(Object.values(metrics).reduce((acc, m) => acc + m.oee, 0) / (Object.values(metrics).length || 1)), unit: '%', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: '평균 가동률', value: Math.round(Object.values(metrics).reduce((acc, m) => acc + m.availability, 0) / (Object.values(metrics).length || 1)), unit: '%', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: '성능 효율', value: Math.round(Object.values(metrics).reduce((acc, m) => acc + m.performance, 0) / (Object.values(metrics).length || 1)), unit: '%', icon: TrendingDown, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: '양품률', value: Math.round(Object.values(metrics).reduce((acc, m) => acc + m.quality, 0) / (Object.values(metrics).length || 1)), unit: '%', icon: Target, color: 'text-purple-500', bg: 'bg-purple-50' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-2 rounded-lg", kpi.bg)}>
                <kpi.icon className={kpi.color} size={20} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">LIVE</span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{kpi.label}</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-bold text-slate-800">{kpi.value}</span>
              <span className="text-slate-400 font-medium">{kpi.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* OEE Trend Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            공정별 OEE 비교 분석
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="availability" name="가동률" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="performance" name="성능 효율" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="quality" name="양품률" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottleneck List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">진성 병목 분석 (Top Loss)</h3>
          <div className="space-y-4">
            {bottlenecks.sort((a, b) => b.lineStopImpactScore - a.lineStopImpactScore).map((b, i) => (
              <div key={b.processId} className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-slate-700">{b.processName}</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-bold",
                    b.isCritical ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"
                  )}>
                    {b.isCritical ? "심각" : "정상"}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-1000",
                      b.isCritical ? "bg-red-500" : "bg-blue-500"
                    )}
                    style={{ width: `${b.lineStopImpactScore}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>손실 지수: {b.lineStopImpactScore}</span>
                  <span>누적 손실: {Math.round(b.accumulatedLossMs / 60000)}분</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">주요 지연 사유 (Pareto)</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">1</span>
                <span>설비 센서 오작동 (충전 공정)</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold">2</span>
                <span>안전 점검 소요 증가</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold">3</span>
                <span>숙련도에 따른 Takt Time 편차</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
