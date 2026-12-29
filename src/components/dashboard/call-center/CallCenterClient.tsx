"use client";

import React, { useState, useTransition, useMemo, useRef } from "react";
import {
  Headset,
  Plus,
  Search,
  Pencil,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  UserPlus,
  CheckCircle2,
  Circle,
  RotateCcw,
  FolderPlus,
  Layers,
  Tag,
  AlertCircle,
  Download,
  Upload,
  FileJson,
  Loader2,
} from "lucide-react";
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
import { CallSpeechCategory, CallSpeechItem } from "@/lib/db/schema";
import {
  CallCenterData,
  CallSpeechWithItems,
  getCallCenterDataAction,
  reorderSpeechItemsAction,
  deleteCallSpeechAction,
  importCallSpeechesJsonAction,
} from "@/app/actions/callCenterActions";
import { SpeechFormModal } from "./SpeechFormModal";
import { CategoryModal } from "./CategoryModal";
import { CreateLeadFromCallModal } from "./CreateLeadFromCallModal";
import { cn } from "@/lib/utils";

interface SortableTalkingPointProps {
  item: CallSpeechItem;
  index: number;
  total: number;
  isChecked: boolean;
  onToggleCheck: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

function SortableTalkingPoint({
  item,
  index,
  total,
  isChecked,
  onToggleCheck,
  onMove,
}: SortableTalkingPointProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-xl border p-4 transition-all flex items-start gap-3",
        isChecked
          ? "bg-emerald-500/5 border-emerald-500/30"
          : "bg-page-bg/40 border-border hover:border-accent/40",
        isDragging && "shadow-lg ring-2 ring-accent/40 z-20 opacity-95 bg-surface-white"
      )}
    >
      {/* Drag Handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder talking point"
        className="mt-0.5 p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface-white cursor-grab active:cursor-grabbing border-0 bg-transparent shrink-0"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Call Progress Check Toggle */}
      <button
        type="button"
        onClick={() => onToggleCheck(item.id)}
        aria-label={isChecked ? "Unmark talking point" : "Mark talking point covered"}
        className="mt-0.5 p-0.5 rounded-full text-text-muted hover:text-accent border-0 bg-transparent cursor-pointer shrink-0"
      >
        {isChecked ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        ) : (
          <Circle className="w-5 h-5" />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-mono font-medium text-accent bg-accent/10 px-2 py-0.5 rounded">
            Step {index + 1}
          </span>
          {item.title && (
            <span
              className={cn(
                "text-sm font-medium",
                isChecked ? "text-text-muted line-through" : "text-text-primary"
              )}
            >
              {item.title}
            </span>
          )}
        </div>
        <p
          className={cn(
            "text-sm leading-relaxed whitespace-pre-wrap",
            isChecked ? "text-text-muted" : "text-text-secondary"
          )}
        >
          {item.content}
        </p>
      </div>

      {/* Quick Up / Down Buttons */}
      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(index, -1)}
          aria-label="Move point up"
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-white disabled:opacity-30 border-0 bg-transparent cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(index, 1)}
          aria-label="Move point down"
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-white disabled:opacity-30 border-0 bg-transparent cursor-pointer"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

interface CallCenterClientProps {
  initialData: CallCenterData;
}

export function CallCenterClient({ initialData }: CallCenterClientProps) {
  const [categories, setCategories] = useState<CallSpeechCategory[]>(initialData.categories);
  const [speeches, setSpeeches] = useState<CallSpeechWithItems[]>(initialData.speeches);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSpeechId, setSelectedSpeechId] = useState<string>(
    initialData.speeches[0]?.id || ""
  );
  const [checkedItemsBySpeech, setCheckedItemsBySpeech] = useState<Record<string, Set<string>>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [importStatusMessage, setImportStatusMessage] = useState<string | null>(null);
  const [isDraggingJson, setIsDraggingJson] = useState(false);
  const jsonDropInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modals
  const [isSpeechModalOpen, setIsSpeechModalOpen] = useState(false);
  const [editingSpeech, setEditingSpeech] = useState<CallSpeechWithItems | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CallSpeechCategory | null>(null);

  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const refreshData = (focusSpeechId?: string) => {
    startTransition(async () => {
      const res = await getCallCenterDataAction();
      if (res.success && res.data) {
        setCategories(res.data.categories);
        setSpeeches(res.data.speeches);
        if (focusSpeechId) {
          setSelectedSpeechId(focusSpeechId);
        } else if (
          res.data.speeches.length > 0 &&
          !res.data.speeches.some((s) => s.id === selectedSpeechId)
        ) {
          setSelectedSpeechId(res.data.speeches[0].id);
        }
      } else if (res.error) {
        setErrorMessage(res.error);
      }
    });
  };

  const filteredSpeeches = useMemo(() => {
    return speeches.filter((speech) => {
      if (selectedCategoryId !== "all" && speech.categoryId !== selectedCategoryId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = speech.title.toLowerCase().includes(q);
        const matchesSummary = speech.summary?.toLowerCase().includes(q);
        const matchesCategory = speech.categoryName.toLowerCase().includes(q);
        const matchesItems = speech.items.some(
          (it) =>
            it.content.toLowerCase().includes(q) || it.title?.toLowerCase().includes(q)
        );
        if (!matchesTitle && !matchesSummary && !matchesCategory && !matchesItems) {
          return false;
        }
      }
      return true;
    });
  }, [speeches, selectedCategoryId, searchQuery]);

  const activeSpeech = useMemo(() => {
    return (
      filteredSpeeches.find((s) => s.id === selectedSpeechId) ||
      filteredSpeeches[0] ||
      null
    );
  }, [filteredSpeeches, selectedSpeechId]);

  const activeCheckedSet = activeSpeech
    ? checkedItemsBySpeech[activeSpeech.id] || new Set<string>()
    : new Set<string>();

  const handleToggleCheck = (itemId: string) => {
    if (!activeSpeech) return;
    setCheckedItemsBySpeech((prev) => {
      const current = new Set(prev[activeSpeech.id] || []);
      if (current.has(itemId)) {
        current.delete(itemId);
      } else {
        current.add(itemId);
      }
      return { ...prev, [activeSpeech.id]: current };
    });
  };

  const handleResetChecklist = () => {
    if (!activeSpeech) return;
    setCheckedItemsBySpeech((prev) => ({ ...prev, [activeSpeech.id]: new Set() }));
  };

  const persistReorder = (speechId: string, newItems: CallSpeechItem[]) => {
    setErrorMessage(null);
    setSpeeches((prev) =>
      prev.map((s) => (s.id === speechId ? { ...s, items: newItems } : s))
    );

    startTransition(async () => {
      const res = await reorderSpeechItemsAction({
        speechId,
        orderedItemIds: newItems.map((i) => i.id),
      });
      if (!res.success) {
        setErrorMessage(res.error || "Failed to save new order.");
        refreshData(speechId);
      }
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!activeSpeech) return;
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = activeSpeech.items.findIndex((i) => i.id === active.id);
      const newIndex = activeSpeech.items.findIndex((i) => i.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(activeSpeech.items, oldIndex, newIndex);
        persistReorder(activeSpeech.id, reordered);
      }
    }
  };

  const handleMovePoint = (index: number, direction: -1 | 1) => {
    if (!activeSpeech) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= activeSpeech.items.length) return;
    const reordered = arrayMove(activeSpeech.items, index, targetIndex);
    persistReorder(activeSpeech.id, reordered);
  };

  const handleDeleteSpeech = (speechId: string) => {
    setErrorMessage(null);
    startTransition(async () => {
      const res = await deleteCallSpeechAction(speechId);
      setConfirmDeleteId(null);
      if (res.success) {
        refreshData();
      } else {
        setErrorMessage(res.error || "Failed to delete call speech.");
      }
    });
  };

  const handleExportSpeechJson = (speech: CallSpeechWithItems) => {
    const payload = {
      title: speech.title,
      category: speech.categoryName,
      ...(speech.summary ? { summary: speech.summary } : {}),
      defaultLeadSource: speech.defaultLeadSource,
      ...(speech.defaultServiceType ? { defaultServiceType: speech.defaultServiceType } : {}),
      items: speech.items.map((item) => ({
        ...(item.title ? { title: item.title } : {}),
        content: item.content,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeSlug =
      speech.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "call-speech";
    link.href = url;
    link.download = `${safeSlug}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const processJsonFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setErrorMessage(null);
    setImportStatusMessage(null);

    const files = Array.from(fileList);
    if (files.length > 25) {
      setErrorMessage("You can import up to 25 JSON files at once.");
      return;
    }

    const parsedPayloads: any[] = [];
    for (const file of files) {
      if (!file.name.toLowerCase().endsWith(".json") && file.type !== "application/json") {
        setErrorMessage(`"${file.name}" is not a .json file.`);
        return;
      }
      if (file.size > 1024 * 1024) {
        setErrorMessage(`"${file.name}" exceeds the 1 MB file limit.`);
        return;
      }
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          parsedPayloads.push(...json);
        } else {
          parsedPayloads.push(json);
        }
      } catch {
        setErrorMessage(`Could not parse "${file.name}". Please check that it is valid JSON.`);
        return;
      }
    }

    startTransition(async () => {
      const res = await importCallSpeechesJsonAction(parsedPayloads);
      if (res.success) {
        const catNote =
          res.createdCategories && res.createdCategories.length > 0
            ? ` Auto-created categories: ${res.createdCategories.join(", ")}.`
            : "";
        setImportStatusMessage(
          `Imported ${res.importedCount} call speech${res.importedCount === 1 ? "" : "es"}.${catNote}`
        );
        refreshData(res.firstSpeechId);
      } else {
        setErrorMessage(res.error || "Failed to import JSON speeches.");
      }
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
              <Headset className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">Call Center</h1>
              <p className="text-sm text-text-secondary">
                Structured call scripts, reorderable talking points, and instant CRM lead capture.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setIsCategoryModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 h-10 rounded-lg border border-border bg-surface-white text-sm font-medium text-text-primary hover:bg-page-bg transition-colors cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-text-secondary" />
            <span>New Category</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingSpeech(null);
              setIsSpeechModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors border-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Speech</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 flex items-center justify-between gap-3 text-red-600 dark:text-red-400 text-sm">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs underline border-0 bg-transparent text-inherit cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {importStatusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3 text-emerald-700 dark:text-emerald-300 text-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{importStatusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setImportStatusMessage(null)}
            className="text-xs underline border-0 bg-transparent text-inherit cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Drag & Drop JSON Import Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDraggingJson(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDraggingJson(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDraggingJson(false);
          processJsonFiles(e.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed px-4 py-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3",
          isDraggingJson
            ? "border-accent bg-accent/10"
            : "border-border bg-surface-white/60 hover:border-accent/40"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileJson className="w-4 h-4" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-text-primary">
              Drag & drop <span className="font-mono text-xs text-accent">.json</span> speech
              files here
            </p>
            <p className="text-xs text-text-muted">
              Supports multiple files at once — missing categories are created automatically.
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <input
            ref={jsonDropInputRef}
            type="file"
            multiple
            accept=".json,application/json"
            onChange={(e) => {
              processJsonFiles(e.target.files);
              e.target.value = "";
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={isPending}
            onClick={() => jsonDropInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-border bg-page-bg/60 text-xs font-medium text-text-primary hover:border-accent/50 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5 text-accent" />
            <span>Browse JSON Files</span>
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setSelectedCategoryId("all")}
          className={cn(
            "px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer",
            selectedCategoryId === "all"
              ? "bg-accent text-white border-accent"
              : "bg-surface-white text-text-secondary border-border hover:text-text-primary"
          )}
        >
          All Speeches ({speeches.length})
        </button>

        {categories.map((cat) => {
          const count = speeches.filter((s) => s.categoryId === cat.id).length;
          const isSelected = selectedCategoryId === cat.id;
          return (
            <div key={cat.id} className="inline-flex items-center">
              <button
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5 rounded-l-lg text-xs font-medium border transition-colors cursor-pointer",
                  isSelected
                    ? "bg-accent text-white border-accent"
                    : "bg-surface-white text-text-secondary border-border hover:text-text-primary"
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? "#FFFFFF" : cat.color }}
                />
                <span>
                  {cat.name} ({count})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(cat);
                  setIsCategoryModalOpen(true);
                }}
                aria-label={`Edit category ${cat.name}`}
                className={cn(
                  "px-2 py-1.5 rounded-r-lg border border-l-0 text-xs transition-colors cursor-pointer",
                  isSelected
                    ? "bg-accent text-white/90 border-accent hover:text-white"
                    : "bg-surface-white text-text-muted border-border hover:text-text-primary"
                )}
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Main Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Speech List */}
        <div className="lg:col-span-4 bg-surface-white border border-border rounded-2xl p-4 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search speeches or talking points..."
              className="w-full h-10 pl-9 pr-3.5 rounded-lg border border-border bg-page-bg/40 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto custom-scrollbar pr-1">
            {filteredSpeeches.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Layers className="w-8 h-8 text-text-muted mx-auto opacity-60" />
                <p className="text-sm font-medium text-text-primary">No call speeches found</p>
                <p className="text-xs text-text-muted">
                  Create a new call speech or switch categories.
                </p>
              </div>
            ) : (
              filteredSpeeches.map((speech) => {
                const isActive = activeSpeech?.id === speech.id;
                return (
                  <button
                    key={speech.id}
                    type="button"
                    onClick={() => setSelectedSpeechId(speech.id)}
                    className={cn(
                      "w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer",
                      isActive
                        ? "bg-accent/10 border-accent"
                        : "bg-page-bg/30 border-border hover:border-accent/40"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${speech.categoryColor}1A`,
                          color: speech.categoryColor,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: speech.categoryColor }}
                        />
                        {speech.categoryName}
                      </span>
                      <span className="text-[11px] text-text-muted font-mono">
                        {speech.items.length} steps
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-text-primary line-clamp-1">
                      {speech.title}
                    </p>
                    {speech.summary && (
                      <p className="text-xs text-text-secondary line-clamp-2 mt-1">
                        {speech.summary}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Speech Workspace */}
        <div className="lg:col-span-8 bg-surface-white border border-border rounded-2xl p-6">
          {!activeSpeech ? (
            <div className="py-16 text-center space-y-3">
              <Headset className="w-10 h-10 text-text-muted mx-auto opacity-50" />
              <h2 className="text-base font-semibold text-text-primary">
                Select or create a call speech
              </h2>
              <p className="text-sm text-text-secondary max-w-md mx-auto">
                Choose a categorized script from the left panel to view its talking points and
                convert calls directly into CRM leads.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Speech Header & Primary CTA */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-border">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${activeSpeech.categoryColor}1A`,
                        color: activeSpeech.categoryColor,
                      }}
                    >
                      <Tag className="w-3 h-3" />
                      {activeSpeech.categoryName}
                    </span>
                    <span className="text-xs text-text-muted bg-page-bg px-2.5 py-0.5 rounded-full border border-border">
                      Lead Source: {activeSpeech.defaultLeadSource}
                    </span>
                    {activeSpeech.defaultServiceType && (
                      <span className="text-xs text-text-muted bg-page-bg px-2.5 py-0.5 rounded-full border border-border">
                        {activeSpeech.defaultServiceType}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold text-text-primary">{activeSpeech.title}</h2>
                  {activeSpeech.summary && (
                    <p className="text-sm text-text-secondary">{activeSpeech.summary}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleExportSpeechJson(activeSpeech)}
                    title="Export speech as JSON"
                    className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-border bg-page-bg/50 text-sm font-medium text-text-primary hover:bg-page-bg transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-text-secondary" />
                    <span>Export JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingSpeech(activeSpeech);
                      setIsSpeechModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-border bg-page-bg/50 text-sm font-medium text-text-primary hover:bg-page-bg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4 text-text-secondary" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === activeSpeech.id ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDeleteSpeech(activeSpeech.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium border-0 cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeSpeech.id)}
                      aria-label="Delete speech"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border bg-page-bg/50 text-text-muted hover:text-red-500 hover:border-red-500/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsCreateLeadOpen(true)}
                    className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors border-0 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Lead from Call</span>
                  </button>
                </div>
              </div>

              {/* Talking Points Checklist + Drag Reorder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      Call Script Talking Points ({activeSpeech.items.length})
                    </h3>
                    <p className="text-xs text-text-muted">
                      Drag items up or down to reorder, and check off points during your call.
                    </p>
                  </div>

                  {activeCheckedSet.size > 0 && (
                    <button
                      type="button"
                      onClick={handleResetChecklist}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary border border-border bg-page-bg/40 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset ({activeCheckedSet.size}/{activeSpeech.items.length})
                    </button>
                  )}
                </div>

                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={activeSpeech.items.map((i) => i.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2.5">
                      {activeSpeech.items.map((item, idx) => (
                        <SortableTalkingPoint
                          key={item.id}
                          item={item}
                          index={idx}
                          total={activeSpeech.items.length}
                          isChecked={activeCheckedSet.has(item.id)}
                          onToggleCheck={handleToggleCheck}
                          onMove={handleMovePoint}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <SpeechFormModal
        isOpen={isSpeechModalOpen}
        onClose={() => setIsSpeechModalOpen(false)}
        categories={categories}
        editingSpeech={editingSpeech}
        onSaved={(id) => refreshData(id)}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onSaved={() => refreshData()}
      />

      <CreateLeadFromCallModal
        isOpen={isCreateLeadOpen}
        onClose={() => setIsCreateLeadOpen(false)}
        speech={activeSpeech}
        checkedCount={activeCheckedSet.size}
      />
    </div>
  );
}
