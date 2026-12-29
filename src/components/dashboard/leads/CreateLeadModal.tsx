"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Sparkles, Building2, User, Mail, Phone, DollarSign, Calendar, Layers, FileText, Loader2 } from "lucide-react";
import { createLeadAction } from "@/app/actions/leadActions";

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreateLeadModal({ isOpen, onClose, onSuccess }: CreateLeadModalProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");

  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [source, setSource] = useState("Website");
  const [serviceType, setServiceType] = useState("Custom Software Development");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [expectedTimeline, setExpectedTimeline] = useState("1-3 Months");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    setErrorMessage("");
    startTransition(async () => {
      const res = await createLeadAction({
        company: company.trim(),
        contactName: contactName.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        source,
        serviceType,
        estimatedValue: estimatedValue ? parseFloat(estimatedValue) : undefined,
        expectedTimeline,
        priority,
        notes: notes.trim() || undefined,
      });

      if (res.success) {
        onClose();
        if (onSuccess) onSuccess();
      } else {
        setErrorMessage(res.error || "Failed to create lead.");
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
          className="relative w-full max-w-xl bg-white border border-border rounded-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center font-bold">
                <Plus className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-text-primary">Create New Lead</h2>
                <p className="text-xs text-text-muted font-medium">Record a new potential client inquiry</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-slate-100 transition-colors border-0 bg-transparent cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {errorMessage}
              </div>
            )}

            {/* Section A: Client Information */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                A. Client Information
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. ABC Distributors"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Contact Person</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="text"
                      placeholder="e.g. Ruwan Silva"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Email Address</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="email"
                      placeholder="ruwan@abcdistributors.lk"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Phone / WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="text"
                      placeholder="+94 77 123 4567"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section B: Lead & Opportunity Details */}
            <div className="space-y-3 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                B. Opportunity Details
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Lead Source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary outline-none"
                  >
                    <option value="Website">Company Website / Contact Form</option>
                    <option value="Facebook">Facebook / Instagram</option>
                    <option value="Referral">Client Referral</option>
                    <option value="Cold Outreach">Cold Email / Outreach</option>
                    <option value="Other">Other Channel</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Service Type</label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary outline-none"
                  >
                    <option value="Custom Software Development">Custom Software Development</option>
                    <option value="ERP / SaaS Solution">ERP / SaaS Solution</option>
                    <option value="Mobile App Development">Mobile App (iOS/Android)</option>
                    <option value="E-Commerce / Inventory System">E-Commerce / Inventory System</option>
                    <option value="UI/UX Redesign">UI/UX Redesign & Prototyping</option>
                    <option value="Maintenance & Support">Maintenance & Cloud Support</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Estimated Budget (LKR)</label>
                  <div className="relative">
                    <DollarSign className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="number"
                      placeholder="e.g. 500000"
                      value={estimatedValue}
                      onChange={(e) => setEstimatedValue(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-primary">Expected Timeline</label>
                  <select
                    value={expectedTimeline}
                    onChange={(e) => setExpectedTimeline(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary outline-none"
                  >
                    <option value="1-3 Months">1 – 3 Months</option>
                    <option value="3-6 Months">3 – 6 Months</option>
                    <option value="Less than 1 Month (Urgent)">Urgent (&lt; 1 Month)</option>
                    <option value="6+ Months">6+ Months (Enterprise)</option>
                  </select>
                </div>
              </div>

              {/* Priority */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Initial Priority</label>
                <div className="flex gap-2">
                  {(["Low", "Medium", "High"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 h-8 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        priority === p
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-600 border-border hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Initial Requirements */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-primary">Initial Requirements / Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Stock tracking, daily sales reports, multiple user roles..."
                  className="w-full p-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none resize-none"
                />
              </div>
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
                disabled={isPending || !company.trim()}
                className="px-5 h-9 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-accent/90 transition-all disabled:opacity-50 cursor-pointer border-0 flex items-center gap-1.5"
              >
                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Lead Record"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

