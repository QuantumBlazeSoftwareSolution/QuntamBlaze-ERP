"use client";

import React, { useState, useTransition, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Loader2,
  Mic,
  Upload,
  FileJson,
  CheckCircle2,
} from "lucide-react";
import { z } from "zod";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CallSpeechCategory } from "@/lib/db/schema";
import {
  CallSpeechWithItems,
  createCallSpeechAction,
  updateCallSpeechAction,
} from "@/app/actions/callCenterActions";

interface DraftItem {
  localId: string;
  id?: string;
  title: string;
  content: string;
}

interface SortableDraftItemProps {
  item: DraftItem;
  index: number;
  total: number;
  onChange: (localId: string, field: "title" | "content", value: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (localId: string) => void;
}

function SortableDraftItem({
  item,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: SortableDraftItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.localId,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border border-border bg-page-bg/60 p-3.5 space-y-2.5 transition-shadow ${
        isDragging ? "shadow-lg ring-2 ring-accent/40 z-20 opacity-90" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-white cursor-grab active:cursor-grabbing border-0 bg-transparent shrink-0"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <span className="text-xs font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded">
          #{index + 1}
        </span>

        <input
          type="text"
          value={item.title}
          onChange={(e) => onChange(item.localId, "title", e.target.value)}
          placeholder="Step label (e.g. Greeting, Discovery, Pitch)"
          className="flex-1 h-8 px-2.5 rounded-lg border border-border bg-surface-white text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            aria-label="Move up"
            className="p-1 rounded text-text-muted hover:text-text-primary disabled:opacity-30 border-0 bg-transparent cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
            aria-label="Move down"
            className="p-1 rounded text-text-muted hover:text-text-primary disabled:opacity-30 border-0 bg-transparent cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={total <= 1}
            onClick={() => onRemove(item.localId)}
            aria-label="Remove talking point"
            className="p-1 rounded text-text-muted hover:text-red-500 disabled:opacity-30 border-0 bg-transparent cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <textarea
        rows={2}
        value={item.content}
        onChange={(e) => onChange(item.localId, "content", e.target.value)}
        placeholder="Enter what the agent should say or ask..."
        className="w-full px-3 py-2 rounded-lg border border-border bg-surface-white text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent resize-y"
        required
      />
    </div>
  );
}

interface SpeechFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CallSpeechCategory[];
  editingSpeech?: CallSpeechWithItems | null;
  onSaved: (speechId?: string) => void;
}

const LEAD_SOURCES = [
  "Cold Outreach",
  "Website",
  "Referral",
  "LinkedIn",
  "Conference",
  "Partner",
  "Other",
];

const SERVICE_TYPES = [
  "Custom Software Development",
  "Custom Web App",
  "ERP/SaaS",
  "Mobile App",
  "UI/UX",
  "Maintenance",
];

const importedSpeechJsonSchema = z.object({
  title: z.string().trim().min(2, "JSON 'title' must be at least 2 characters").max(255),
  category: z.string().trim().max(120).optional(),
  summary: z.string().trim().max(1000).optional(),
  defaultLeadSource: z.string().trim().max(100).optional(),
  defaultServiceType: z.string().trim().max(255).optional(),
  items: z
    .array(
      z.object({
        title: z.string().trim().max(150).optional(),
        content: z.string().trim().min(1, "Each item in JSON must have non-empty 'content'").max(4000),
      })
    )
    .min(1, "JSON 'items' array must contain at least 1 talking point")
    .max(50, "Maximum 50 talking points allowed"),
});

export function SpeechFormModal({
  isOpen,
  onClose,
  categories,
  editingSpeech,
  onSaved,
}: SpeechFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");
  const [importSuccessMessage, setImportSuccessMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [summary, setSummary] = useState("");
  const [defaultLeadSource, setDefaultLeadSource] = useState("Cold Outreach");
  const [defaultServiceType, setDefaultServiceType] = useState("Custom Software Development");
  const [items, setItems] = useState<DraftItem[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage("");
    setImportSuccessMessage("");
    if (editingSpeech) {
      setTitle(editingSpeech.title);
      setCategoryId(editingSpeech.categoryId);
      setSummary(editingSpeech.summary || "");
      setDefaultLeadSource(editingSpeech.defaultLeadSource || "Cold Outreach");
      setDefaultServiceType(editingSpeech.defaultServiceType || "Custom Software Development");
      setItems(
        editingSpeech.items.length > 0
          ? editingSpeech.items.map((it) => ({
              localId: it.id,
              id: it.id,
              title: it.title || "",
              content: it.content,
            }))
          : [{ localId: `draft-${Date.now()}`, title: "Greeting", content: "" }]
      );
    } else {
      setTitle("");
      setCategoryId(categories[0]?.id || "");
      setSummary("");
      setDefaultLeadSource("Cold Outreach");
      setDefaultServiceType("Custom Software Development");
      setItems([
        { localId: `draft-${Date.now()}-1`, title: "Greeting", content: "" },
        { localId: `draft-${Date.now()}-2`, title: "Discovery", content: "" },
      ]);
    }
  }, [isOpen, editingSpeech, categories]);

  if (!isOpen) return null;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.localId === active.id);
        const newIndex = prev.findIndex((i) => i.localId === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const handleItemChange = (localId: string, field: "title" | "content", value: string) => {
    setItems((prev) =>
      prev.map((it) => (it.localId === localId ? { ...it, [field]: value } : it))
    );
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    setItems((prev) => arrayMove(prev, index, targetIndex));
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { localId: `draft-${Date.now()}-${prev.length}`, title: "", content: "" },
    ]);
  };

  const handleRemoveItem = (localId: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.localId !== localId));
  };

  const handleJsonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErrorMessage("");
    setImportSuccessMessage("");

    if (!file.name.toLowerCase().endsWith(".json") && file.type !== "application/json") {
      setErrorMessage("Please upload a valid .json file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setErrorMessage("JSON file is too large. Maximum size is 1 MB.");
      return;
    }

    try {
      const rawText = await file.text();
      const parsedJson = JSON.parse(rawText);
      const validated = importedSpeechJsonSchema.safeParse(parsedJson);

      if (!validated.success) {
        setErrorMessage(
          validated.error.issues[0]?.message || "Invalid JSON structure for call speech."
        );
        return;
      }

      const data = validated.data;
      setTitle(data.title);
      setSummary(data.summary || "");

      if (data.defaultLeadSource && LEAD_SOURCES.includes(data.defaultLeadSource)) {
        setDefaultLeadSource(data.defaultLeadSource);
      }
      if (data.defaultServiceType && SERVICE_TYPES.includes(data.defaultServiceType)) {
        setDefaultServiceType(data.defaultServiceType);
      }
      if (data.category) {
        const matchedCategory = categories.find(
          (c) => c.name.toLowerCase() === data.category!.toLowerCase()
        );
        if (matchedCategory) {
          setCategoryId(matchedCategory.id);
        }
      }

      setItems(
        data.items.map((it, idx) => ({
          localId: `imported-${Date.now()}-${idx}`,
          title: it.title || "",
          content: it.content,
        }))
      );

      setImportSuccessMessage(
        `Loaded "${data.title}" (${data.items.length} talking points) from ${file.name}. Review and save below.`
      );
    } catch {
      setErrorMessage("Could not parse JSON file. Please check that it is valid JSON.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const validItems = items
      .map((it) => ({
        id: it.id,
        title: it.title.trim() || null,
        content: it.content.trim(),
      }))
      .filter((it) => it.content.length > 0);

    if (!title.trim()) {
      setErrorMessage("Speech title is required.");
      return;
    }
    if (!categoryId) {
      setErrorMessage("Please select a category.");
      return;
    }
    if (validItems.length === 0) {
      setErrorMessage("Add at least one talking point with content.");
      return;
    }

    startTransition(async () => {
      if (editingSpeech) {
        const res = await updateCallSpeechAction({
          id: editingSpeech.id,
          categoryId,
          title: title.trim(),
          summary: summary.trim() || null,
          defaultLeadSource,
          defaultServiceType,
          items: validItems,
        });
        if (res.success) {
          onSaved(editingSpeech.id);
          onClose();
        } else {
          setErrorMessage(res.error || "Failed to update call speech.");
        }
      } else {
        const res = await createCallSpeechAction({
          categoryId,
          title: title.trim(),
          summary: summary.trim() || null,
          defaultLeadSource,
          defaultServiceType,
          items: validItems,
        });
        if (res.success) {
          onSaved(res.speechId);
          onClose();
        } else {
          setErrorMessage(res.error || "Failed to create call speech.");
        }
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
          className="relative w-full max-w-2xl bg-surface-white border border-border rounded-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-page-bg/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  {editingSpeech ? "Edit Call Speech" : "New Call Speech"}
                </h2>
                <p className="text-xs text-text-muted">
                  Configure script details and drag to reorder talking points
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-page-bg transition-colors border-0 bg-transparent cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
            {/* JSON Import Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-dashed border-border bg-page-bg/50">
              <div className="flex items-center gap-2.5">
                <FileJson className="w-5 h-5 text-accent shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-text-primary">Import Speech from JSON</p>
                  <p className="text-[11px] text-text-muted">
                    Upload a .json script file to auto-fill title, summary, and talking points
                  </p>
                </div>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface-white text-xs font-medium text-text-primary hover:border-accent/50 transition-colors cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 text-accent" />
                  <span>Upload JSON</span>
                </button>
              </div>
            </div>

            {importSuccessMessage && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{importSuccessMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Speech Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Outbound ERP Discovery Call"
                  className="w-full h-10 px-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                >
                  {categories.length === 0 ? (
                    <option value="">No categories yet — create a category first</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Default Lead Source
                </label>
                <select
                  value={defaultLeadSource}
                  onChange={(e) => setDefaultLeadSource(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {LEAD_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Default Service Type (for Lead Creation)
                </label>
                <select
                  value={defaultServiceType}
                  onChange={(e) => setDefaultServiceType(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-white text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {SERVICE_TYPES.map((srv) => (
                    <option key={srv} value={srv}>
                      {srv}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Goal / Summary
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief description of when to use this call script..."
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
              </div>
            </div>

            {/* Draggable Talking Points List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">Talking Points List</h3>
                  <p className="text-xs text-text-muted">
                    Drag handles or use arrows to reorder steps
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-accent/10 text-accent hover:bg-accent/20 transition-colors border-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Point
                </button>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={items.map((i) => i.localId)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2.5">
                    {items.map((item, idx) => (
                      <SortableDraftItem
                        key={item.localId}
                        item={item}
                        index={idx}
                        total={items.length}
                        onChange={handleItemChange}
                        onMove={handleMoveItem}
                        onRemove={handleRemoveItem}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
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
                {editingSpeech ? "Save Changes" : "Create Speech"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
