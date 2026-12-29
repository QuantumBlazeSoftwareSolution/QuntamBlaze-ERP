"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import {
  Users,
  UserPlus,
  CheckCircle2,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Layers,
  DollarSign,
} from "lucide-react";
import { LeadsTable } from "@/components/dashboard/leads/LeadsTable";
import { CreateLeadModal } from "@/components/dashboard/leads/CreateLeadModal";
import { LeadSourcesChart } from "@/components/dashboard/leads/LeadSourcesChart";
import { LeadWithActivities, getLeadsAction } from "@/app/actions/leadActions";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils/format";

interface LeadsPageClientProps {
  initialLeads: LeadWithActivities[];
}

export default function LeadsPageClient({ initialLeads }: LeadsPageClientProps) {
  const [leads, setLeads] = useState<LeadWithActivities[]>(initialLeads);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(async () => {
      const res = await getLeadsAction();
      if (res.success && res.leads) {
        setLeads(res.leads);
      }
    });
  };

  const filteredLeads = leads.filter((lead) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCompany = lead.company?.toLowerCase().includes(q);
      const matchContact = lead.contactName?.toLowerCase().includes(q);
      const matchService = lead.serviceType?.toLowerCase().includes(q);
      const matchId = lead.id?.toLowerCase().includes(q);
      if (!matchCompany && !matchContact && !matchService && !matchId) {
        return false;
      }
    }
    return true;
  });

  const wonLeads = leads.filter((l) => l.status === "Won");
  const totalPipelineLKR = leads
    .filter((l) => l.status !== "Lost")
    .reduce((sum, l) => sum + Number(l.estimatedValue || 0), 0);

  const stats = [
    {
      label: "Pipeline Value",
      value: formatCurrency(totalPipelineLKR),
      badge: `${leads.length} leads`,
      badgeClass: "bg-slate-100 text-slate-600",
      valueClass: "text-text-primary",
    },
    {
      label: "New Leads",
      value: leads.filter((l) => l.status === "New").length,
      badge: "Inbound",
      badgeClass: "bg-blue-50 text-blue-700",
      valueClass: "text-text-primary",
    },
    {
      label: "In Progress",
      value: leads.filter((l) =>
        ["Qualified", "Discovery", "Proposal", "Negotiation"].includes(l.status)
      ).length,
      badge: "Pipeline",
      badgeClass: "bg-slate-100 text-slate-600",
      valueClass: "text-text-primary",
    },
    {
      label: "Won Deals",
      value: wonLeads.length,
      badge: "Converted",
      badgeClass: "bg-emerald-50 text-emerald-700",
      valueClass: "text-accent",
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header - Crisp Title with Meaningful Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Leads & Inquiries</h1>
          <p className="text-text-secondary mt-1 text-sm">
            Track inquiries, qualify prospective software clients, and convert deals seamlessly to active projects.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-accent text-white font-bold text-xs rounded-xl hover:bg-accent/90 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Lead
        </button>
      </div>

      {/* Top Overview: Minimal Sources on Left, Clean Balanced Metrics on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Side: Sources */}
        <div className="lg:col-span-8">
          <LeadSourcesChart leads={leads} />
        </div>

        {/* Right Side: 4 Balanced Metric Cards */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-white border border-border rounded-xl p-4 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-[11px] font-bold text-text-muted uppercase tracking-[0.1em] block mb-1">
                  {stat.label}
                </span>
                <p
                  className={cn(
                    "text-xl font-bold tracking-tight font-mono text-text-primary",
                    stat.valueClass
                  )}
                >
                  {stat.value}
                </p>
              </div>

              {/* Right side balanced badge pill */}
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-md border border-divider/60 shrink-0",
                  stat.badgeClass
                )}
              >
                {stat.badge}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-3 border border-border rounded-2xl">
        <div className="flex items-center gap-2 flex-1 max-w-md bg-page-bg border border-divider rounded-xl px-3.5 py-2">
          <Search className="w-4 h-4 text-text-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company, contact, or service..."
            className="bg-transparent border-none outline-none text-xs text-text-primary w-full placeholder:text-text-muted"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-text-muted mr-1 shrink-0" />
          <div className="flex bg-page-bg p-1 rounded-xl border border-divider shrink-0">
            {(["all", "New", "Contacted", "Qualified", "Proposal", "Won", "Lost"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={cn(
                    "px-3 py-1 text-[11px] font-semibold rounded-lg transition-all tracking-wide",
                    statusFilter === tab
                      ? "bg-white text-accent font-bold border border-divider"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {tab === "all" ? "All Stages" : tab}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <LeadsTable statusFilter={statusFilter} data={filteredLeads} onRefresh={handleRefresh} />
      </motion.div>

      {/* Create Lead Modal */}
      <CreateLeadModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          handleRefresh();
        }}
      />
    </div>
  );
}
