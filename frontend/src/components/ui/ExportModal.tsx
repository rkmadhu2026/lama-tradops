import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, X, FileText, FileJson, Sheet, CheckCircle2 } from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateRange: string;
  exchange: string;
}

export function ExportModal({ isOpen, onClose, dateRange, exchange }: ExportModalProps) {
  const [format, setFormat] = useState<"PDF" | "CSV" | "JSON">("PDF");
  const [metrics, setMetrics] = useState({
    latency: true,
    queues: true,
    incidents: false,
    capacity: false
  });
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      setDone(true);
      setTimeout(() => {
        setDone(false);
        onClose();
      }, 2000);
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={!exporting ? onClose : undefined}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-[var(--le-card)] border border-[var(--le-border-strong)] rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-[var(--le-border)] flex justify-between items-center bg-[var(--le-card-solid)]/50">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--le-text)]">Export Report</h2>
              <button 
                onClick={onClose} 
                disabled={exporting}
                className="p-2 rounded-xl hover:bg-[var(--le-border)] transition-colors disabled:opacity-50 text-[var(--le-muted)]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-8 space-y-8">
              {/* Context info */}
              <div className="flex gap-4 p-5 rounded-2xl bg-[var(--le-border)]/30 border border-[var(--le-border)] shadow-inner">
                <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--le-muted)] mb-2">Time Range</p>
                  <p className="text-xl font-bold text-[var(--le-text)] tracking-tight">{dateRange}</p>
                </div>
                <div className="w-px bg-[var(--le-border)]" />
                <div className="flex-1 pl-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--le-muted)] mb-2">Exchange</p>
                  <p className="text-xl font-bold text-[var(--le-text)] tracking-tight">{exchange === 'ALL' ? 'All' : exchange}</p>
                </div>
              </div>

              {/* Format selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--le-text)] mb-4">File Format</p>
                <div className="grid grid-cols-3 gap-4">
                  {(["PDF", "CSV", "JSON"] as const).map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => setFormat(fmt)}
                      className={`flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all ${format === fmt ? 'bg-[var(--le-primary)]/10 border-[var(--le-primary)] text-[var(--le-primary)] shadow-[var(--le-btn-primary-shadow)]' : 'border-[var(--le-border-strong)] text-[var(--le-muted)] hover:bg-[var(--le-border)]'}`}
                    >
                      {fmt === "PDF" && <FileText className="size-6" />}
                      {fmt === "CSV" && <Sheet className="size-6" />}
                      {fmt === "JSON" && <FileJson className="size-6" />}
                      <span className="font-bold text-sm tracking-wide">{fmt}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Metrics selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--le-text)] mb-4">Include Modules</p>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(metrics).map(([key, val]) => (
                    <label key={key} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${val ? 'border-[var(--le-primary)]/50 bg-[var(--le-primary)]/5 shadow-sm text-[var(--le-text)]' : 'border-[var(--le-border)] hover:bg-[var(--le-border)] text-[var(--le-muted)]'}`}>
                      <input 
                        type="checkbox" 
                        checked={val} 
                        onChange={() => setMetrics(m => ({ ...m, [key]: !m[key as keyof typeof metrics] }))} 
                        className="accent-[var(--le-primary)] w-5 h-5 rounded" 
                      />
                      <span className="font-bold text-sm capitalize">{key}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-[var(--le-border)] bg-[var(--le-card-solid)]/50 flex justify-end gap-4">
              <button 
                onClick={onClose} 
                disabled={exporting}
                className="px-6 py-3 rounded-xl font-bold text-[var(--le-text)] hover:bg-[var(--le-border)] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleExport}
                disabled={exporting || done}
                className="px-8 py-3 rounded-xl font-black uppercase tracking-widest text-white transition-all shadow-[var(--le-btn-primary-shadow)] hover:brightness-110 flex items-center gap-3 min-w-[150px] justify-center"
                style={{ background: "linear-gradient(135deg, var(--le-primary), color-mix(in srgb, var(--le-accent) 70%, var(--le-primary)))" }}
              >
                {exporting ? (
                  <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : done ? (
                  <><CheckCircle2 className="size-5" /> Downloaded</>
                ) : (
                  <><Download className="size-5" /> Export</>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
