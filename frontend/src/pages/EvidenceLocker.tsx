import { useState } from "react";
import { PageFrame } from "@/components/layout/PageFrame";
import { Card } from "@/components/ui/Card";
import {
  FileText,
  FileJson,
  Image as ImageIcon,
  BarChart2,
  Bell,
  Ticket,
  FileBadge,
  Download,
  FolderKanban,
  Search,
  Files,
} from "lucide-react";

type EvidenceType =
  | "Grafana Snapshot"
  | "PromQL Export"
  | "Kibana Query"
  | "Alert Payload"
  | "Change Ticket"
  | "RCA PDF"
  | "Drill Report"
  | "Audit Export"
  | "Screenshot";
type BundleCategory =
  | "Incident"
  | "DR Drill"
  | "Compliance"
  | "VAPT"
  | "Change";

interface EvidenceFile {
  id: string;
  name: string;
  type: EvidenceType;
  size: string;
  addedBy: string;
  addedAt: string;
  description: string;
}

interface EvidenceBundle {
  id: string;
  title: string;
  category: BundleCategory;
  linkedId: string;
  date: string;
  fileCount: number;
  totalSize: string;
  status: "Open" | "Sealed" | "Submitted";
  files: EvidenceFile[];
}

const TYPE_CONFIG: Record<
  EvidenceType,
  { icon: React.ElementType; color: string }
> = {
  "Grafana Snapshot": { icon: BarChart2, color: "text-orange-500" },
  "PromQL Export": { icon: FileJson, color: "text-blue-500" },
  "Kibana Query": { icon: Search, color: "text-yellow-500" },
  "Alert Payload": { icon: Bell, color: "text-red-500" },
  "Change Ticket": { icon: Ticket, color: "text-purple-500" },
  "RCA PDF": { icon: FileText, color: "text-emerald-500" },
  "Drill Report": { icon: FileBadge, color: "text-indigo-500" },
  "Audit Export": { icon: Files, color: "text-pink-500" },
  Screenshot: { icon: ImageIcon, color: "text-teal-500" },
};

export function EvidenceLocker() {
  const [selected, setSelected] = useState<EvidenceBundle | null>(null);

  return (
    <PageFrame
      title="Evidence Locker"
      subtitle="Secure artifact retention and compliance archive for audits and RCAs."
    >
      <div className="flex gap-8 h-[800px]">
        {/* Left Side */}
        <div className="w-1/3 border-r border-slate-100 pr-8">
          <div className="space-y-4">
            <button
              onClick={() =>
                setSelected({
                  id: "B-001",
                  title: "INC-2026-0142 Logs",
                  category: "Incident",
                  linkedId: "INC-2026-0142",
                  date: "May 5, 2026",
                  fileCount: 1,
                  totalSize: "1MB",
                  status: "Open",
                  files: [
                    {
                      id: "f1",
                      name: "Grafana Dashboard",
                      type: "Grafana Snapshot",
                      size: "1.2MB",
                      addedBy: "Priya Nair",
                      addedAt: "May 5, 2026 10:00",
                      description: "CPU usage graphs",
                    },
                  ],
                })
              }
              className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-slate-300"
            >
              INC-2026-0142 Logs
            </button>
          </div>
        </div>

        {/* Right Side */}
        <div className="w-2/3">
          {selected ? (
            <Card className="h-full p-8 border-[var(--le-border)] bg-[var(--le-card)] rounded-[2.5rem] shadow-[var(--le-glass-shadow)]">
              <div>
                <h3 className="text-2xl font-bold mb-8">{selected.title}</h3>
                <div className="space-y-6">
                  {selected.files.map((f) => {
                    const typeConfig = TYPE_CONFIG[f.type];
                    const IconComp = typeConfig.icon;
                    return (
                      <div
                        key={f.id}
                        className="group flex items-start gap-6 p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-[var(--le-primary)]/20 transition-all"
                      >
                        <div
                          className={`p-4 rounded-2xl bg-slate-50 border border-slate-100 ${typeConfig.color}`}
                        >
                          <IconComp className="size-8" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-4 mb-2">
                            <h4 className="font-bold text-lg text-slate-800 truncate pr-4">
                              {f.name}
                            </h4>
                            <span className="shrink-0 px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-black text-slate-400 uppercase">
                              {f.size}
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 mb-4 leading-relaxed font-medium">
                            {f.description}
                          </p>
                          <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span className="flex items-center gap-2">
                              <div className="size-1.5 rounded-full bg-[var(--le-primary)]" />{" "}
                              {f.type}
                            </span>
                            <span className="text-slate-200">/</span>
                            <span>
                              Added by{" "}
                              <strong className="text-slate-700">
                                {f.addedBy}
                              </strong>
                            </span>
                            <span className="text-slate-200">/</span>
                            <span>{f.addedAt}</span>
                          </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-all">
                          <button className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-[var(--le-primary)] rounded-xl border border-slate-100">
                            <Download className="size-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 p-12">
              <div className="p-10 bg-white rounded-[2.5rem] shadow-sm mb-8">
                <FolderKanban className="size-16 text-slate-200" />
              </div>
              <p className="text-2xl font-bold text-slate-400 tracking-tight">
                Select an Evidence Bundle
              </p>
              <p className="text-slate-400 text-sm mt-3 font-medium">
                Choose an archive from the left to view included artifacts and
                logs.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
