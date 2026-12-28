"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, CreditCard, MapPin, Briefcase, Calendar, DollarSign, Loader2, AlertCircle } from "lucide-react";
import { convertLeadToWonAction } from "@/app/actions/leadActions";
import { LeadWithActivities } from "@/app/actions/leadActions";

interface ConvertToClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: LeadWithActivities;
  onSuccess?: (clientId: string, projectId: string) => void;
}

export function ConvertToClientModal({
  isOpen,
  onClose,
  lead,
  onSuccess,
}: ConvertToClientModalProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");

  const [projectName, setProjectName] = useState(
    `${lead.company} — ${lead.serviceType || "Software Solution"}`
  );
  const [agreedBudget, setAgreedBudget] = useState(
    lead.estimatedValue ? Number(lead.estimatedValue) : 500000
  );
  const [billingAddress, setBillingAddress] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("40% Advance, Milestones upon delivery");
  const [projectDeadline, setProjectDeadline] = useState("");
  const [projectDescription, setProjectDescription] = useState(lead.notes || "");

  if (!isOpen) return null;

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    startTransition(async () => {
      const res = await convertLeadToWonAction(lead.id, {
        projectName: projectName.trim(),
        agreedBudget: Number(agreedBudget),
        billingAddress: billingAddress.trim() || undefined,
        paymentTerms,
        projectDeadline: projectDeadline ? new Date(projectDeadline) : undefined,
        projectDescription: projectDescription.trim() || undefined,
      });

      if (res.success && res.clientId && res.projectId) {
        onClose();
        if (onSuccess) onSuccess(res.clientId, res.projectId);
      } else {
        setErrorMessage(res.error || "Failed to convert lead to client & project.");
      }
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg bg-white border border-border rounded-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-6 border-b border-border flex items-center justify-between bg-emerald-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-text-primary">Deal Won — Convert to Client & Project</h2>
                <p className="text-xs text-emerald-700 font-semibold">
                  Establishing partnership with {lead.company}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-slate-100 transition-colors border-0 bg-transparent cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleConvert} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200/80 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-rose-800">Unable to complete conversion</p>
                  <p className="text-[11px] text-rose-600 mt-0.5 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Explanation box */}
            <div className="p-3.5 bg-slate-50 border border-border rounded-xl text-xs text-text-secondary leading-relaxed">
              Upon confirmation, this deal will be marked as <strong>WON</strong>. The system will automatically create an official <strong>Client Record</strong> and initialize a <strong>Project Record</strong> ready for sprint execution.
            </div>

            {/* Project Title */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-accent" /> Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
              />
            </div>

            {/* Agreed Budget & Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-accent" /> Agreed Budget (LKR)
                </label>
                <input
                  type="number"
                  required
                  value={agreedBudget}
                  onChange={(e) => setAgreedBudget(Number(e.target.value))}
                  className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-accent" /> Target Deadline
                </label>
                <input
                  type="date"
                  value={projectDeadline}
                  onChange={(e) => setProjectDeadline(e.target.value)}
                  className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                />
              </div>
            </div>

            {/* Billing Address */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-text-muted" /> Client Billing Address
              </label>
              <input
                type="text"
                placeholder="e.g. No. 45, Galle Road, Colombo 03, Sri Lanka"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
              />
            </div>

            {/* Payment Terms */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-text-muted" /> Commercial Payment Terms
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary outline-none"
              >
                <option value="40% Advance, Milestones upon delivery">40% Advance, Milestones upon delivery</option>
                <option value="50% Advance, 50% on Handover">50% Advance, 50% on Handover</option>
                <option value="Net-30 Standard Terms">Net-30 Standard Terms</option>
                <option value="Net-15 Invoice">Net-15 Invoice</option>
                <option value="Monthly Retainer Agreement">Monthly Retainer Agreement</option>
              </select>
            </div>

            {/* Scope / Initial Project Notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-primary">Initial Scope / Handover Notes</label>
              <textarea
                rows={2}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Key deliverables and specifications agreed..."
                className="w-full p-2.5 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="px-4 h-9 border border-border rounded-lg text-xs font-bold text-text-secondary hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending || !projectName.trim()}
                className="px-5 h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all disabled:opacity-50 cursor-pointer border-0 flex items-center gap-1.5"
              >
                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Confirm Deal & Create Project"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
