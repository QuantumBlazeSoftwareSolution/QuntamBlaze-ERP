"use client";

import React, { useState, useTransition, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  UserPlus,
  Building2,
  User,
  Phone,
  Mail,
  DollarSign,
  Loader2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { CallSpeechWithItems, createLeadFromCallAction } from "@/app/actions/callCenterActions";

interface CreateLeadFromCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  speech: CallSpeechWithItems | null;
  checkedCount?: number;
}

export function CreateLeadFromCallModal({
  isOpen,
  onClose,
  speech,
  checkedCount = 0,
}: CreateLeadFromCallModalProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");
  const [createdLeadId, setCreatedLeadId] = useState<string | null>(null);

  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [source, setSource] = useState("Cold Outreach");
  const [serviceType, setServiceType] = useState("Custom Software Development");
  const [expectedTimeline, setExpectedTimeline] = useState("1-3 Months");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [status, setStatus] = useState<"New" | "Contacted" | "Qualified">("Contacted");
  const [callOutcome, setCallOutcome] = useState("Interested - Follow-up Scheduled");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!isOpen || !speech) return;
    setErrorMessage("");
    setCreatedLeadId(null);
    setCompany("");
    setContactName("");
    setContactPhone("");
    setContactEmail("");
    setSource(speech.defaultLeadSource || "Cold Outreach");
    setServiceType(speech.defaultServiceType || "Custom Software Development");
    setExpectedTimeline("1-3 Months");
    setEstimatedValue("");
    setPriority("Medium");
    setStatus("Contacted");
    setCallOutcome("Interested - Follow-up Scheduled");
    setNotes(
      checkedCount > 0
        ? `Call conducted using "${speech.title}" (${checkedCount}/${speech.items.length} talking points covered).`
        : `Call conducted using "${speech.title}".`
    );
  }, [isOpen, speech, checkedCount]);

  if (!isOpen || !speech) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!company.trim()) {
      setErrorMessage("Company or customer name is required.");
      return;
    }

    startTransition(async () => {
      const res = await createLeadFromCallAction({
        speechId: speech.id,
        speechTitle: speech.title,
        company: company.trim(),
        contactName: contactName.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        source,
        serviceType,
        expectedTimeline,
        estimatedValue: estimatedValue ? parseFloat(estimatedValue) : undefined,
        priority,
        status,
        callOutcome: callOutcome.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      if (res.success && res.leadId) {
        setCreatedLeadId(res.leadId);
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
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-xl bg-surface-white border border-border rounded-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-page-bg/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Convert Call to CRM Lead
                </h2>
                <p className="text-xs text-text-muted">
                  Script: <span className="text-text-secondary font-medium">{speech.title}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-page-bg border-0 bg-transparent cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {createdLeadId ? (
            <div className="p-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text-primary">Lead Created Successfully</h3>
                <p className="text-sm text-text-secondary mt-1">
                  Lead <span className="font-mono font-semibold text-accent">{createdLeadId}</span>{" "}
                  for <span className="font-medium text-text-primary">{company}</span> has been
                  added to the CRM pipeline with the call activity logged.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-lg border border-border text-sm font-medium text-text-secondary hover:text-text-primary bg-transparent cursor-pointer"
                >
                  Back to Call Center
                </button>
                <Link
                  href="/dashboard/leads"
                  className="px-5 h-10 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium inline-flex items-center gap-2"
                >
                  View in Leads
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
              {errorMessage && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Company / Customer Name *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-text-muted absolute left-3 top-3" />
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Apex Holdings (Pvt) Ltd"
                      className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Contact Person
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-text-muted absolute left-3 top-3" />
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Kasun Perera"
                      className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-text-muted absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+94 77 123 4567"
                      className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-text-muted absolute left-3 top-3" />
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="contact@company.com"
                      className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Estimated Budget (LKR)
                  </label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-text-muted absolute left-3 top-3" />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={estimatedValue}
                      onChange={(e) => setEstimatedValue(e.target.value)}
                      placeholder="500000"
                      className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Initial Stage
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "New" | "Contacted" | "Qualified")}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="New">New</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as "Low" | "Medium" | "High")}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Service Type
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="Custom Software Development">Custom Software Development</option>
                    <option value="Custom Web App">Custom Web App</option>
                    <option value="ERP/SaaS">ERP/SaaS</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="UI/UX">UI/UX</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Timeline
                  </label>
                  <select
                    value={expectedTimeline}
                    onChange={(e) => setExpectedTimeline(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="1-3 Months">1-3 Months</option>
                    <option value="3-6 Months">3-6 Months</option>
                    <option value="6+ Months">6+ Months</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Call Outcome & Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Capture key requirements, pain points, or follow-up date..."
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-y"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-lg border border-border text-sm font-medium text-text-secondary hover:text-text-primary bg-transparent cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 h-10 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium inline-flex items-center gap-2 border-0 cursor-pointer disabled:opacity-60"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Lead
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
