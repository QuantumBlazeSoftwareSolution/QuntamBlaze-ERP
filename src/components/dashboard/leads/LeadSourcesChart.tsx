"use client";

import React, { useMemo } from "react";
import { LeadWithActivities } from "@/app/actions/leadActions";

interface LeadSourcesChartProps {
  leads: LeadWithActivities[];
}

export function LeadSourcesChart({ leads }: LeadSourcesChartProps) {
  const { sourceData, maxCount } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const lead of leads) {
      const src = (lead.source || "Direct").trim();
      counts[src] = (counts[src] || 0) + 1;
    }

    const total = leads.length || 1;
    const sorted = Object.entries(counts)
      .map(([source, count]) => ({
        source,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    const max = sorted.length > 0 ? sorted[0].count : 1;

    return {
      sourceData: sorted,
      maxCount: max,
    };
  }, [leads]);

  return (
    <div className="bg-white border border-border rounded-xl p-5 h-full flex flex-col justify-between">
      {/* Header - Simple & Clean */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-[0.1em]">
          Sources
        </h3>
        <span className="text-[11px] font-mono font-medium text-text-muted">
          {leads.length} leads
        </span>
      </div>

      {/* Categorical Distribution Bars */}
      <div className="space-y-3 flex-1 flex flex-col justify-center">
        {sourceData.length === 0 ? (
          <div className="py-8 text-center text-text-muted text-xs">
            No source data
          </div>
        ) : (
          sourceData.map((item, idx) => {
            const widthPercent = Math.max(Math.round((item.count / maxCount) * 100), 5);
            const isTop = idx === 0;

            return (
              <div key={item.source}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-text-primary">
                    {item.source}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-text-primary">{item.count}</span>
                    <span className="text-text-muted w-8 text-right">{item.percentage}%</span>
                  </div>
                </div>

                {/* Progress bar track */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isTop ? "bg-accent" : "bg-slate-300"
                    }`}
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
