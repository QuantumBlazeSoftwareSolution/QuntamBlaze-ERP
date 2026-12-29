"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Building2,
  Mail,
  Phone,
  User,
  Globe,
  Zap,
  Calendar,
  MessageSquare,
  PhoneCall,
  Users2,
  Plus,
  TrendingUp,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { LeadWithActivities, updateLeadStatusAction, addLeadActivityAction, getLeadByIdAction } from "@/app/actions/leadActions";
import { ConvertToClientModal } from "./ConvertToClientModal";

interface LeadDetailsSheetProps {
  lead: LeadWithActivities | null;
  onClose: () => void;
  onRefresh?: () => void;
}

const PIPELINE_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "Discovery",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

export function LeadDetailsSheet({ lead, onClose, onRefresh }: LeadDetailsSheetProps) {
  const [tab, setTab] = useState<"overview" | "activities" | "notes">("overview");
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Local state copy of current lead for optimistic / seamless updates
  const [localLead, setLocalLead] = useState<LeadWithActivities | null>(lead);

  // When a lead is selected or changes, load its freshest activities
  React.useEffect(() => {
    setLocalLead(lead);
    if (lead?.id) {
      getLeadByIdAction(lead.id).then((res) => {
        if (res.success && res.lead) {
          setLocalLead((prev) => (prev?.id === res.lead!.id ? res.lead! : prev));
        }
      });
    }
  }, [lead?.id]);

  // Activity form states
  const [activityType, setActivityType] = useState<"Call" | "Meeting" | "Email" | "Note">("Call");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDesc, setActivityDesc] = useState("");
  const [nextActionDate, setNextActionDate] = useState("");

  if (!localLead) return null;

  const isWon = localLead.status === "Won";
  const isLost = localLead.status === "Lost";

  const handleStatusChange = (newStatus: string) => {
    let lostReason: string | undefined;
    if (newStatus === "Lost") {
      const reason = prompt("Please provide reason for marking as Lost (e.g. Budget too low, Competitor, Not interested):");
      if (!reason) return;
      lostReason = reason;
    }

    // 1. Optimistically update localLead right away without page reload or closing sheet
    const prevLead = { ...localLead };
    setLocalLead((prev) =>
      prev
        ? {
            ...prev,
            status: newStatus,
            lostReason: newStatus === "Lost" ? lostReason || "No reason specified" : null,
          }
        : null
    );

    // 2. Perform server action in transition
    startTransition(async () => {
      const res = await updateLeadStatusAction(localLead.id, newStatus, { lostReason });
      if (res.success) {
        // Silently refresh the parent leads list without closing the drawer
        if (onRefresh) onRefresh();
      } else {
        // Rollback on failure
        setLocalLead(prevLead);
        alert(res.error || "Failed to update status.");
      }
    });
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim()) return;

    const newActivityTitle = activityTitle.trim();
    const newActivityDesc = activityDesc.trim();
    const newActionDate = nextActionDate ? new Date(nextActionDate) : undefined;

    setActivityTitle("");
    setActivityDesc("");
    setNextActionDate("");

    startTransition(async () => {
      const res = await addLeadActivityAction({
        leadId: localLead.id,
        type: activityType,
        title: newActivityTitle,
        description: newActivityDesc || undefined,
        nextActionDate: newActionDate,
      });

      if (res.success) {
        // Optimistically add activity into local list
        setLocalLead((prev) => {
          if (!prev) return null;
          const currentActs = prev.activities || [];
          return {
            ...prev,
            activities: [
              {
                id: `ACT-${Date.now()}`,
                leadId: prev.id,
                type: activityType,
                title: newActivityTitle,
                description: newActivityDesc || null,
                outcome: null,
                nextAction: null,
                nextActionDate: newActionDate || null,
                performedBy: "current_user",
                createdAt: new Date(),
              },
              ...currentActs,
            ],
          };
        });
        if (onRefresh) onRefresh();
      }
    });
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-[80] overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-white border-l border-border flex flex-col z-10"
          >
            {/* Header */}
            <div className="p-6 border-b border-border bg-slate-50/50 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-accent bg-accent/10 px-2 py-0.5 rounded">
                    {localLead.id}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                      isWon
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : isLost
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {localLead.status}
                  </span>
                </div>
                <h2 className="text-xl font-black text-text-primary tracking-tight">{localLead.company}</h2>
                <p className="text-xs text-text-muted font-medium mt-0.5">
                  {localLead.serviceType || "Custom Software Development"}
                </p>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-slate-100 transition-colors border-0 bg-transparent cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pipeline Stage Bar */}
            <div className="px-6 py-3 bg-white border-b border-border overflow-x-auto custom-scrollbar">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-2">
                Sales Pipeline Stage
              </span>
              <div className="flex items-center gap-1.5 min-w-max">
                {PIPELINE_STAGES.map((stage) => {
                  const isActive = localLead.status === stage;
                  const isWonStage = stage === "Won";
                  const isLostStage = stage === "Lost";

                  return (
                    <button
                      key={stage}
                      disabled={isPending || (isWonStage && !isWon)}
                      onClick={() => {
                        if (isWonStage) {
                          setIsConvertModalOpen(true);
                        } else {
                          handleStatusChange(stage);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all border cursor-pointer ${
                        isActive
                          ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                          : isWonStage
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          : isLostStage
                          ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                          : "bg-slate-50 text-slate-600 border-border hover:bg-slate-100"
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-border bg-slate-50/50 px-6">
              {[
                { id: "overview", label: "Overview" },
                { id: "activities", label: `Interactions & History (${localLead.activities?.length || 0})` },
                { id: "notes", label: "Discovery Notes" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as any)}
                  className={`py-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer bg-transparent border-0 ${
                    tab === t.id
                      ? "border-accent text-accent"
                      : "border-transparent text-text-muted hover:text-text-primary"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
              {/* TAB 1: OVERVIEW */}
              {tab === "overview" && (
                <div className="space-y-6">
                  {/* Converted Banner if Won */}
                  {isWon && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Deal Converted to Client & Project</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-emerald-600 block text-[10px] font-bold">CLIENT RECORD</span>
                          <span className="font-bold text-slate-900">{localLead.convertedClientId || "Established"}</span>
                        </div>
                        <div>
                          <span className="text-emerald-600 block text-[10px] font-bold">PROJECT INITIALIZED</span>
                          <span className="font-bold text-slate-900">{localLead.convertedProjectId || "Active"}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Financial & Priority Metric Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 border border-border rounded-xl">
                      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
                        Est. Value
                      </span>
                      <p className="text-base font-extrabold text-text-primary mt-0.5">
                        LKR {Number(localLead.estimatedValue || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-border rounded-xl">
                      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
                        Priority
                      </span>
                      <p className="text-sm font-bold text-text-primary mt-0.5">{localLead.priority || "Medium"}</p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-border rounded-xl">
                      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
                        Timeline
                      </span>
                      <p className="text-sm font-bold text-text-primary mt-0.5">{localLead.expectedTimeline || "1-3 Mos"}</p>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                      Contact Information
                    </span>
                    <div className="p-4 bg-slate-50 border border-border rounded-xl space-y-2.5 text-xs">
                      <div className="flex items-center gap-2.5">
                        <User className="w-4 h-4 text-text-muted shrink-0" />
                        <span className="font-bold text-text-primary">{localLead.contactName || "Not specified"}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 text-text-muted shrink-0" />
                        <span className="font-medium text-text-secondary">{localLead.contactEmail || "Not provided"}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-text-muted shrink-0" />
                        <span className="font-medium text-text-secondary">{localLead.contactPhone || "Not provided"}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Globe className="w-4 h-4 text-text-muted shrink-0" />
                        <span className="text-text-muted">Source:</span>
                        <span className="font-bold text-text-primary">{localLead.source}</span>
                      </div>
                    </div>
                  </div>

                  {/* Lost Reason if applicable */}
                  {isLost && localLead.lostReason && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                        Lost Reason
                      </span>
                      <p className="text-xs text-rose-700">{localLead.lostReason}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ACTIVITIES / INTERACTIONS */}
              {tab === "activities" && (
                <div className="space-y-6">
                  {/* Log new interaction */}
                  <form onSubmit={handleAddActivity} className="p-4 bg-slate-50 border border-border rounded-xl space-y-3">
                    <span className="text-xs font-bold text-text-primary block">Log Client Interaction / Follow-up</span>

                    <div className="flex gap-2">
                      {(["Call", "Meeting", "Email", "Note"] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setActivityType(type)}
                          className={`px-3 py-1 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                            activityType === type
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-600 border-border"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Summary (e.g. Discovery call completed, Quotation discussion)"
                      value={activityTitle}
                      onChange={(e) => setActivityTitle(e.target.value)}
                      className="w-full h-8 px-3 bg-white border border-border rounded-lg text-xs font-medium text-text-primary outline-none focus:border-accent"
                    />

                    <textarea
                      rows={2}
                      placeholder="Notes / Client responses..."
                      value={activityDesc}
                      onChange={(e) => setActivityDesc(e.target.value)}
                      className="w-full p-2.5 bg-white border border-border rounded-lg text-xs font-medium text-text-primary outline-none focus:border-accent resize-none"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Calendar className="w-3.5 h-3.5" />
                        <input
                          type="date"
                          value={nextActionDate}
                          onChange={(e) => setNextActionDate(e.target.value)}
                          className="h-7 px-2 bg-white border border-border rounded text-[11px] outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isPending || !activityTitle.trim()}
                        className="px-3 py-1 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-lg transition-all border-0 cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Log Interaction
                      </button>
                    </div>
                  </form>

                  {/* Activity Timeline List */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                      Interaction History
                    </span>

                    {(!localLead.activities || localLead.activities.length === 0) ? (
                      <p className="text-xs text-text-muted italic">No interactions recorded yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {localLead.activities.map((act) => (
                          <div key={act.id} className="p-3.5 bg-white border border-border rounded-xl space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                                {act.type === "Call" && <PhoneCall className="w-3.5 h-3.5 text-blue-500" />}
                                {act.type === "Meeting" && <Users2 className="w-3.5 h-3.5 text-purple-500" />}
                                {act.type === "Email" && <Mail className="w-3.5 h-3.5 text-amber-500" />}
                                {act.type === "Note" && <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />}
                                {act.type === "StatusChange" && <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />}
                                {act.title}
                              </span>
                              <span className="text-[10px] text-text-muted">
                                {new Date(act.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            {act.description && (
                              <p className="text-xs text-text-secondary leading-relaxed">{act.description}</p>
                            )}

                            {act.nextActionDate && (
                              <p className="text-[10px] text-accent font-bold mt-1">
                                Next Follow-up: {new Date(act.nextActionDate).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: DISCOVERY NOTES */}
              {tab === "notes" && (
                <div className="space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                    Initial Requirements & Scope Notes
                  </span>
                  <div className="p-4 bg-slate-50 border border-border rounded-xl">
                    <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                      {localLead.notes || "No discovery notes entered yet."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Sticky Action Bar */}
            <div className="p-4 border-t border-border bg-slate-50 flex items-center justify-between">
              <div>
                {!isLost && !isWon && (
                  <button
                    onClick={() => handleStatusChange("Lost")}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-transparent border-0 cursor-pointer"
                  >
                    Mark as Lost
                  </button>
                )}
              </div>

              <div>
                {!isWon && (
                  <button
                    onClick={() => setIsConvertModalOpen(true)}
                    className="px-5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all cursor-pointer border-0 flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Deal Won — Convert
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Convert to Won Modal */}
      {isConvertModalOpen && (
        <ConvertToClientModal
          isOpen={isConvertModalOpen}
          onClose={() => setIsConvertModalOpen(false)}
          lead={localLead}
          onSuccess={() => {
            setIsConvertModalOpen(false);
            if (onRefresh) onRefresh();
          }}
        />
      )}
    </>
  );
}
