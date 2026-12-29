"use client";

import { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpDown, MoreVertical } from "lucide-react";
import { IDChip } from "@/components/ui/IDChip";
import { LeadDetailsSheet } from "./LeadDetailsSheet";
import { LeadWithActivities } from "@/app/actions/leadActions";
import { formatCurrency } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

// Minimal, elegant stage indicators with subtle status dot
const STAGE_CONFIG: Record<string, { dot: string; label: string; text: string }> = {
  New: { dot: "bg-blue-500", label: "New", text: "text-slate-700" },
  Contacted: { dot: "bg-slate-400", label: "Contacted", text: "text-slate-700" },
  Qualified: { dot: "bg-emerald-500", label: "Qualified", text: "text-slate-800" },
  Discovery: { dot: "bg-indigo-400", label: "Discovery", text: "text-slate-700" },
  Proposal: { dot: "bg-amber-500", label: "Proposal", text: "text-slate-800" },
  Negotiation: { dot: "bg-orange-500", label: "Negotiation", text: "text-slate-800" },
  Won: { dot: "bg-emerald-600", label: "Won", text: "text-emerald-700" },
  Lost: { dot: "bg-slate-300", label: "Lost", text: "text-slate-400" },
};

// Subtle, low-noise priority presentation
const PRIORITY_CONFIG: Record<string, { text: string; bg: string }> = {
  High: { text: "text-rose-600", bg: "bg-rose-50 border-rose-100" },
  Medium: { text: "text-slate-600", bg: "bg-slate-100/70 border-slate-200/60" },
  Low: { text: "text-slate-400", bg: "bg-slate-50 border-slate-200/40" },
};

const columnHelper = createColumnHelper<LeadWithActivities>();

interface LeadsTableProps {
  statusFilter: string;
  data: LeadWithActivities[];
  onRefresh?: () => void;
}

export function LeadsTable({ statusFilter, data, onRefresh }: LeadsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedLead, setSelectedLead] = useState<LeadWithActivities | null>(null);

  const filtered = useMemo(
    () => (statusFilter === "all" ? data : data.filter((l) => l.status === statusFilter)),
    [statusFilter, data]
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("id", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1.5 hover:text-accent transition-colors"
            onClick={() => column.toggleSorting()}
          >
            LED-ID <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => <IDChip id={info.getValue() as string} />,
      }),
      columnHelper.accessor("company", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1.5 hover:text-accent transition-colors"
            onClick={() => column.toggleSorting()}
          >
            Company <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => (
          <span className="text-[13px] text-text-primary">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("contactName", {
        header: "Contact",
        cell: (info) => (
          <span className="text-[13px] text-text-secondary">
            {info.getValue() || "—"}
          </span>
        ),
      }),
      columnHelper.accessor("source", {
        header: "Source",
        cell: (info) => (
          <span className="text-[12px] text-text-secondary">
            {info.getValue() || "Direct"}
          </span>
        ),
      }),
      columnHelper.accessor("priority", {
        header: "Priority",
        cell: (info) => {
          const val = (info.getValue() as string) || "Medium";
          const cfg = PRIORITY_CONFIG[val] || PRIORITY_CONFIG.Medium;
          return (
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-normal border",
                cfg.bg,
                cfg.text
              )}
            >
              {val}
            </span>
          );
        },
      }),
      columnHelper.accessor("status", {
        header: "Stage",
        cell: (info) => {
          const status = info.getValue() as string;
          const cfg = STAGE_CONFIG[status] || { dot: "bg-slate-400", label: status, text: "text-slate-600" };
          return (
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200/70">
              <span className={cn("text-[11px] font-normal tracking-tight", cfg.text)}>
                {cfg.label}
              </span>
            </div>
          );
        },
      }),
      columnHelper.accessor("estimatedValue", {
        header: ({ column }) => (
          <button
            className="flex items-center gap-1.5 hover:text-accent transition-colors"
            onClick={() => column.toggleSorting()}
          >
            Est. Budget <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => {
          const val = Number(info.getValue() || 0);
          return (
            <span className="text-[13px] font-mono text-text-primary">
              {val > 0 ? formatCurrency(val) : "Pending"}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        cell: () => (
          <button className="p-1.5 text-text-muted hover:text-text-primary transition-colors">
            <MoreVertical className="w-4 h-4" />
          </button>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Keep selectedLead in sync with updated data if it's currently open
  const currentSelectedLead = useMemo(() => {
    if (!selectedLead) return null;
    return data.find((l) => l.id === selectedLead.id) || selectedLead;
  }, [selectedLead, data]);

  return (
    <>
      <div className="w-full bg-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[900px]">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-divider bg-page-bg">
                  {hg.headers.map((header, index) => {
                    const isCol0 = index === 0;
                    const isCol1 = index === 1;

                    return (
                      <th
                        key={header.id}
                        className={cn(
                          "px-5 py-3.5 text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] whitespace-nowrap bg-page-bg",
                          isCol0 && "sticky left-0 z-20 w-[140px] min-w-[140px]",
                          isCol1 && "sticky left-[140px] z-20 w-[220px] min-w-[220px] border-r border-divider"
                        )}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="px-5 py-12 text-center text-text-muted text-sm">
                      No leads found matching the selected filter.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row, i) => (
                    <motion.tr
                      key={row.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.02, duration: 0.2 }}
                      className={cn(
                        "group border-b border-divider hover:bg-page-bg/60 transition-colors cursor-pointer",
                        row.original.status === "Lost" && "opacity-60",
                        row.original.status === "Won" && "bg-success/5"
                      )}
                      onClick={() => setSelectedLead(row.original)}
                    >
                      {row.getVisibleCells().map((cell, index) => {
                        const isCol0 = index === 0;
                        const isCol1 = index === 1;

                        return (
                          <td
                            key={cell.id}
                            className={cn(
                              "px-5 py-3.5 whitespace-nowrap",
                              isCol0 && "sticky left-0 z-10 w-[140px] min-w-[140px] bg-white group-hover:bg-slate-50 transition-colors",
                              isCol1 && "sticky left-[140px] z-10 w-[220px] min-w-[220px] bg-white group-hover:bg-slate-50 border-r border-divider transition-colors"
                            )}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        );
                      })}
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-divider bg-page-bg flex items-center justify-between">
          <span className="text-[12px] text-text-muted">
            {filtered.length} lead{filtered.length !== 1 ? "s" : ""}
          </span>
          <span className="text-[12px] font-mono font-bold text-text-secondary">
            Pipeline:{" "}
            {formatCurrency(filtered.reduce((s, l) => s + Number(l.estimatedValue || 0), 0))}
          </span>
        </div>
      </div>

      <LeadDetailsSheet
        lead={currentSelectedLead}
        onClose={() => setSelectedLead(null)}
        onRefresh={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </>
  );
}
