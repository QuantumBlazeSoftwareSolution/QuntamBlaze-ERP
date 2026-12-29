"use client";

import React, { useState, useTransition, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FolderPlus, Loader2, Trash2 } from "lucide-react";
import { CallSpeechCategory } from "@/lib/db/schema";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/callCenterActions";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory?: CallSpeechCategory | null;
  onSaved: () => void;
}

const COLOR_PRESETS = [
  "#10B981",
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#EC4899",
  "#06B6D4",
  "#EF4444",
];

export function CategoryModal({
  isOpen,
  onClose,
  editingCategory,
  onSaved,
}: CategoryModalProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#10B981");

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage("");
    if (editingCategory) {
      setName(editingCategory.name);
      setDescription(editingCategory.description || "");
      setColor(editingCategory.color || "#10B981");
    } else {
      setName("");
      setDescription("");
      setColor("#10B981");
    }
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    startTransition(async () => {
      if (editingCategory) {
        const res = await updateCategoryAction({
          id: editingCategory.id,
          name: name.trim(),
          description: description.trim() || null,
          color,
        });
        if (res.success) {
          onSaved();
          onClose();
        } else {
          setErrorMessage(res.error || "Failed to update category.");
        }
      } else {
        const res = await createCategoryAction({
          name: name.trim(),
          description: description.trim() || null,
          color,
        });
        if (res.success) {
          onSaved();
          onClose();
        } else {
          setErrorMessage(res.error || "Failed to create category.");
        }
      }
    });
  };

  const handleDelete = () => {
    if (!editingCategory) return;
    setErrorMessage("");
    startTransition(async () => {
      const res = await deleteCategoryAction(editingCategory.id);
      if (res.success) {
        onSaved();
        onClose();
      } else {
        setErrorMessage(res.error || "Failed to delete category.");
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
          className="relative w-full max-w-md bg-surface-white border border-border rounded-2xl overflow-hidden z-10"
        >
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-page-bg/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                <FolderPlus className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-text-primary">
                {editingCategory ? "Edit Category" : "New Speech Category"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-page-bg border-0 bg-transparent cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Category Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cold Outreach, Retention, VIP Support"
                className="w-full h-10 px-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional notes on when to use scripts in this category"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-2">
                Badge Color
              </label>
              <div className="flex items-center gap-2.5">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setColor(preset)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      color === preset ? "border-text-primary scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: preset }}
                    aria-label={`Select color ${preset}`}
                  />
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between">
              {editingCategory ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-red-600 hover:bg-red-500/10 border-0 bg-transparent cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-9 rounded-lg border border-border text-xs font-medium text-text-secondary hover:text-text-primary bg-transparent cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 h-9 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium inline-flex items-center gap-1.5 border-0 cursor-pointer disabled:opacity-60"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingCategory ? "Update" : "Create"}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
