import { useState, useEffect, useRef } from "react";
import { PageFrame } from "@/components/layout/PageFrame";
import { Terminal, Play, Pause, Download, Search } from "lucide-react";

type LogLevel = "INFO" | "WARN" | "ERROR" | "CRIT";

interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

const SERVICES = ["api-gateway", "oms-router", "rms-engine", "market-data"];

function generateLog(): LogEntry {
  const levels: LogLevel[] = ["INFO", "INFO", "INFO", "INFO", "WARN", "ERROR"];
  if (Math.random() > 0.95) levels.push("CRIT");
  
  const level = levels[Math.floor(Math.random() * levels.length)];
  const service = SERVICES[Math.floor(Math.random() * SERVICES.length)];
  
  let message = "Normal operation metric logged";
  if (level === "WARN") message = "Latency spike detected in downstream connection";
  if (level === "ERROR") message = "Connection timeout reaching db-cluster-04";
  if (level === "CRIT") message = "FATAL: Node memory exhausted, terminating process";

  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    level,
    service,
    message: `${message} [req_id=${Math.random().toString(36).substring(7)}]`
  };
}

export function LiveLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filterLevel, setFilterLevel] = useState<LogLevel | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setLogs(prev => {
        const newLogs = [...prev, generateLog()];
        if (newLogs.length > 200) return newLogs.slice(newLogs.length - 200);
        return newLogs;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    if (!isPaused && endOfLogsRef.current) {
      endOfLogsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, isPaused]);

  const filteredLogs = logs.filter(log => {
    if (filterLevel !== "ALL" && log.level !== filterLevel) return false;
    if (search && !log.message.toLowerCase().includes(search.toLowerCase()) && !log.service.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getLevelColor = (level: LogLevel) => {
    switch(level) {
      case "INFO": return "text-blue-400";
      case "WARN": return "text-amber-400";
      case "ERROR": return "text-red-400";
      case "CRIT": return "text-fuchsia-500 bg-fuchsia-500/10 font-bold px-1 rounded";
      default: return "text-slate-400";
    }
  };

  return (
    <PageFrame title="Live System Logs" subtitle="Real-time tail of microservice standard outputs">
      <div className="bg-[#0c0a09] border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col h-[75vh]">
        {/* Toolbar */}
        <div className="bg-[#1c1917] border-b border-slate-800 p-6 flex flex-wrap gap-4 justify-between items-center">
          <div className="flex gap-4 items-center">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${isPaused ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'}`}
            >
              {isPaused ? <><Play className="size-4" /> Resume</> : <><Pause className="size-4" /> Pause</>}
            </button>
            <div className="h-6 w-px bg-slate-700" />
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Grep logs..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="bg-[#0c0a09] border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm font-mono text-slate-300 focus:outline-none focus:border-blue-500 w-64 transition-all"
              />
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <select 
              value={filterLevel} 
              onChange={e => setFilterLevel(e.target.value as LogLevel | "ALL")}
              className="bg-[#0c0a09] border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Levels</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
              <option value="CRIT">CRITICAL</option>
            </select>
            <button className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors">
              <Download className="size-4" />
            </button>
          </div>
        </div>
        
        {/* Terminal Window */}
        <div className="flex-1 overflow-y-auto p-6 font-mono text-[11px] sm:text-xs leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-600">
              <Terminal className="size-16 mb-6 opacity-40" />
              <p className="font-sans text-lg font-bold">Waiting for incoming logs...</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="flex gap-3 hover:bg-white/5 px-2 py-1 rounded break-all transition-colors">
                <span className="text-slate-500 shrink-0">{log.timestamp.split('T')[1].replace('Z','')}</span>
                <span className={`w-14 shrink-0 ${getLevelColor(log.level)}`}>[{log.level}]</span>
                <span className="text-emerald-400 shrink-0 w-28 truncate">[{log.service}]</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            ))
          )}
          <div ref={endOfLogsRef} />
        </div>
      </div>
    </PageFrame>
  );
}
