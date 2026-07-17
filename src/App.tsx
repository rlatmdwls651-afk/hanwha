import { useState, useEffect } from "react";
import { ProductionInput } from "./components/ProductionInput";
import { Dashboard } from "./components/Dashboard";
import { Process, ProductionLog, DashboardData } from "./types";
import { getInitialData, calculateOEEMetrics, analyzeBottlenecks } from "./lib/store";
import { LayoutDashboard, ClipboardList, Settings, Factory } from "lucide-react";
import { cn } from "./lib/utils";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "input" | "settings">("dashboard");
  const [data, setData] = useState<{ processes: Process[]; logs: ProductionLog[] }>(getInitialData());

  useEffect(() => {
    localStorage.setItem("mcs_logs", JSON.stringify(data.logs));
  }, [data.logs]);

  const handleAddLog = (newLog: Omit<ProductionLog, "id">) => {
    const log: ProductionLog = {
      ...newLog,
      id: crypto.randomUUID(),
    };
    setData((prev) => ({ ...prev, logs: [log, ...prev.logs] }));
  };

  const handleCompleteLog = (id: string, goodQty: number, badQty: number) => {
    setData((prev) => ({
      ...prev,
      logs: prev.logs.map((l) =>
        l.id === id ? { ...l, goodQty, badQty, status: "completed", endTime: new Date().toISOString() } : l
      ),
    }));
  };

  const handleCancelLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== id),
    }));
  };

  const metrics = data.processes.reduce((acc, p) => {
    acc[p.id] = calculateOEEMetrics(data.logs, p);
    return acc;
  }, {} as any);

  const bottlenecks = analyzeBottlenecks(data.processes, data.logs);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Factory size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-800">K9 MCS 추진장약</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">생산 최적화 시스템</p>
            </div>
          </div>

          <nav className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
            {[
              { id: "dashboard", label: "분석 대시보드", icon: LayoutDashboard },
              { id: "input", label: "현장 데이터 입력", icon: ClipboardList },
              { id: "settings", label: "설정", icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  activeTab === tab.id
                    ? "bg-white text-blue-600 shadow-sm ring-1 ring-slate-100"
                    : "text-slate-500 hover:text-slate-700"
                )}
              >
                <tab.icon size={16} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:block text-right">
              <p className="text-xs font-bold text-slate-500">2026년 7월 16일</p>
              <p className="text-[10px] text-slate-400 uppercase">PGM 사업부 현장관리자</p>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center font-bold text-slate-400">
              PG
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "dashboard" && (
              <Dashboard 
                processes={data.processes} 
                metrics={metrics} 
                bottlenecks={bottlenecks} 
              />
            )}
            {activeTab === "input" && (
              <ProductionInput 
                processes={data.processes} 
                activeLogs={data.logs.filter(l => l.status === 'running')}
                onAddLog={handleAddLog}
                onCompleteLog={handleCompleteLog}
                onCancelLog={handleCancelLog}
              />
            )}
            {activeTab === "settings" && (
              <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm max-w-2xl mx-auto text-center space-y-4">
                <Settings className="mx-auto text-slate-300" size={48} />
                <h3 className="text-xl font-bold text-slate-800">시스템 설정</h3>
                <p className="text-slate-500">Takt Time 설정, 시프트 시간 조정 및 설비 관리자 메뉴입니다.</p>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors">
                  설정 변경 (Admin)
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Status Bar */}
      <footer className="bg-white border-t border-slate-100 py-3 fixed bottom-0 w-full z-10 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> 시스템 정상 가동 중</span>
            <span>버전 1.0.4-LTS</span>
          </div>
          <div>© 2026 K9 MCS 생산 최적화 시스템. PGM Division.</div>
        </div>
      </footer>
    </div>
  );
}
