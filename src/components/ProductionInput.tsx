import { CheckCircle2, Clock, Play, AlertCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { Process, ProductionLog } from "../types";
import { cn } from "../lib/utils";

interface ProductionInputProps {
  processes: Process[];
  onAddLog: (log: Omit<ProductionLog, "id">) => void;
  activeLogs: ProductionLog[];
  onCompleteLog: (id: string, goodQty: number, badQty: number) => void;
  onCancelLog: (id: string) => void;
}

export function ProductionInput({ processes, onAddLog, activeLogs, onCompleteLog, onCancelLog }: ProductionInputProps) {
  const [selectedProcess, setSelectedProcess] = useState<string>("");
  const [downtimeReason, setDowntimeReason] = useState("");
  const [downtimeMinutes, setDowntimeMinutes] = useState(0);

  const handleStart = (processId: string) => {
    onAddLog({
      processId,
      startTime: new Date().toISOString(),
      endTime: null,
      goodQty: 0,
      badQty: 0,
      downtimeMs: 0,
      downtimeReason: "",
      status: "running",
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {processes.map((process) => {
          const activeLog = activeLogs.find((l) => l.processId === process.id);
          
          return (
            <div
              key={process.id}
              className={cn(
                "p-6 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center space-y-4",
                activeLog 
                  ? "bg-blue-50 border-blue-200 shadow-sm" 
                  : "bg-white border-slate-100 hover:border-blue-300 hover:shadow-md cursor-pointer"
              )}
              onClick={() => !activeLog && handleStart(process.id)}
            >
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center",
                activeLog ? "bg-blue-500 text-white animate-pulse" : "bg-slate-100 text-slate-400"
              )}>
                {activeLog ? <Clock size={24} /> : <Play size={24} />}
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-slate-800">{process.name}</h3>
                <p className="text-xs text-slate-500 mt-1">목표 Takt Time: {process.targetTaktTime}s</p>
              </div>

              {activeLog && (
                <div className="w-full pt-4 mt-4 border-t border-blue-100 flex flex-col space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="양품"
                      className="w-1/2 p-2 rounded-lg border border-blue-200 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                      id={`good-${activeLog.id}`}
                    />
                    <input
                      type="number"
                      placeholder="불량"
                      className="w-1/2 p-2 rounded-lg border border-blue-200 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                      id={`bad-${activeLog.id}`}
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">비가동 사유 (선택)</label>
                    <select 
                      className="w-full p-2 rounded-lg border border-blue-200 text-sm outline-none bg-white"
                      id={`reason-${activeLog.id}`}
                    >
                      <option value="">없음</option>
                      <option value="설비 보수">설비 보수</option>
                      <option value="자재 대기">자재 대기</option>
                      <option value="품질 이슈">품질 이슈</option>
                      <option value="안전 점검">안전 점검</option>
                      <option value="교대 휴식">교대 휴식</option>
                    </select>
                  </div>
                  
                  <input
                    type="number"
                    placeholder="비가동 시간(분)"
                    className="w-full p-2 rounded-lg border border-blue-200 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    id={`down-${activeLog.id}`}
                  />

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const good = parseInt((document.getElementById(`good-${activeLog.id}`) as HTMLInputElement).value) || 0;
                        const bad = parseInt((document.getElementById(`bad-${activeLog.id}`) as HTMLInputElement).value) || 0;
                        const reason = (document.getElementById(`reason-${activeLog.id}`) as HTMLSelectElement).value;
                        const downMin = parseInt((document.getElementById(`down-${activeLog.id}`) as HTMLInputElement).value) || 0;
                        
                        onCompleteLog(activeLog.id, good, bad);
                        // Updating extra fields manually for this simplified version
                        const allLogs = JSON.parse(localStorage.getItem('mcs_logs') || '[]');
                        const updated = allLogs.map((l: any) => l.id === activeLog.id ? { ...l, downtimeReason: reason, downtimeMs: downMin * 60000 } : l);
                        localStorage.setItem('mcs_logs', JSON.stringify(updated));
                      }}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} /> 완료
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCancelLog(activeLog.id);
                      }}
                      className="p-2 bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3">
        <AlertCircle className="text-amber-500 shrink-0" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold italic underline underline-offset-2 decoration-amber-300">작업 중 주의사항</p>
          <p className="mt-1">정전기 제거 및 안전 점검 비가동 시간은 반드시 별도로 입력해 주세요. 실제 비정상 지연과 구분되어 OEE에 반영됩니다.</p>
        </div>
      </div>
    </div>
  );
}
