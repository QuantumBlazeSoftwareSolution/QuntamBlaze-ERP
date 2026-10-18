"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Files,
  Plus,
  FileText,
  FileSpreadsheet,
  File as FileIcon,
  Download,
  ExternalLink,
  Trash2,
  FolderPlus,
  Search,
  UploadCloud,
  Loader2,
  X,
  CheckCircle,
  AlertCircle,
  Folder,
  FolderTree,
  ChevronRight,
  ChevronDown,
  Layers,
  ArrowLeft,
} from "lucide-react";
import {
  CategoryWithStats,
  SubCategoryWithStats,
  createTemplateCategoryAction,
  deleteTemplateCategoryAction,
  createTemplateSubCategoryAction,
  deleteTemplateSubCategoryAction,
  uploadTemplateFileAction,
  deleteTemplateFileAction,
} from "@/app/actions/templateActions";
import { TemplateFile } from "@/lib/db/schema/documentTemplates";

interface Props {
  initialCategories: CategoryWithStats[];
}

export function TemplatesPageClient({ initialCategories }: Props) {
  const [categories, setCategories] = useState<CategoryWithStats[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");

  // Navigation / View states
  // Active Main Category (null = Main categories overview view, selected = sub-directory view)
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithStats | null>(null);

  // Active Sub Category inside the selected main category
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategoryWithStats | null>(null);

  // Modals
  const [isCreateCategoryModalOpen, setIsCreateCategoryModalOpen] = useState(false);
  const [isCreateSubModalOpen, setIsCreateSubModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Form states - Main Category
  const [newCatName, setNewCatName] = useState("");
  const [newCatDescription, setNewCatDescription] = useState("");
  const [newCatColor, setNewCatColor] = useState("#10B981");

  // Form states - Sub Category
  const [targetCatIdForSub, setTargetCatIdForSub] = useState<string>("");
  const [newSubName, setNewSubName] = useState("");
  const [newSubSubtitle, setNewSubSubtitle] = useState("");
  const [newSubDescription, setNewSubDescription] = useState("");

  // File Upload states
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCustomName, setUploadCustomName] = useState("");
  const [uploadTargetSubCatId, setUploadTargetSubCatId] = useState<string>("");

  // Loading & Notification states
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Filter Categories by search and sort alphabetically (A-Z)
  const filteredCategories = categories
    .filter((c) => {
      const query = searchQuery.toLowerCase();
      const matchCat =
        c.name.toLowerCase().includes(query) ||
        (c.description && c.description.toLowerCase().includes(query));
      const matchSub = c.subCategories.some(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          (s.subtitle && s.subtitle.toLowerCase().includes(query)) ||
          (s.description && s.description.toLowerCase().includes(query)) ||
          s.files.some((f) => f.name.toLowerCase().includes(query))
      );
      return matchCat || matchSub;
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );

  // Keep selectedCategory synchronized when categories state updates
  const syncSelectedCategory = (updatedCategories: CategoryWithStats[], catIdToSelect?: string) => {
    // Keep categories sorted A-Z
    const sorted = [...updatedCategories].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );
    setCategories(sorted);

    const targetCatId = catIdToSelect || selectedCategory?.id;
    if (targetCatId) {
      const foundCat = sorted.find((c) => c.id === targetCatId) || null;
      if (foundCat) {
        // Also ensure subcategories inside foundCat are sorted A-Z
        foundCat.subCategories.sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );
      }
      setSelectedCategory(foundCat);

      if (foundCat) {
        const currentSubId = selectedSubCategory?.id;
        const foundSub =
          foundCat.subCategories.find((s) => s.id === currentSubId) ||
          (foundCat.subCategories.length > 0 ? foundCat.subCategories[0] : null);
        setSelectedSubCategory(foundSub);
      } else {
        setSelectedSubCategory(null);
      }
    } else {
      setSelectedCategory(null);
      setSelectedSubCategory(null);
    }
  };

  // 1. Create Main Category
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setErrorMessage("");
    startTransition(async () => {
      const res = await createTemplateCategoryAction({
        name: newCatName.trim(),
        description: newCatDescription.trim(),
        color: newCatColor,
      });

      if (res.success && res.category) {
        const newCatWithStats: CategoryWithStats = {
          ...res.category,
          subCategoryCount: 0,
          fileCount: 0,
          subCategories: [],
        };
        const updated = [newCatWithStats, ...categories];
        syncSelectedCategory(updated, newCatWithStats.id);
        setIsCreateCategoryModalOpen(false);
        setNewCatName("");
        setNewCatDescription("");
        setSuccessMessage(`Main category "${res.category.name}" created!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.error || "Failed to create main category.");
      }
    });
  };

  // 2. Delete Main Category
  const handleDeleteCategory = async (catId: string, catName: string) => {
    if (
      !confirm(
        `Are you sure you want to delete main category "${catName}" and all its subcategories & files?`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await deleteTemplateCategoryAction(catId);
      if (res.success) {
        const updated = categories.filter((c) => c.id !== catId);
        syncSelectedCategory(updated);
        setSuccessMessage(`Category "${catName}" deleted.`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.error || "Failed to delete category.");
      }
    });
  };

  // 3. Create Sub Category
  const handleCreateSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !targetCatIdForSub) return;

    setErrorMessage("");
    startTransition(async () => {
      const res = await createTemplateSubCategoryAction({
        categoryId: targetCatIdForSub,
        name: newSubName.trim(),
        subtitle: newSubSubtitle.trim(),
        description: newSubDescription.trim(),
      });

      if (res.success && res.subCategory) {
        const newSubWithStats: SubCategoryWithStats = {
          ...res.subCategory,
          fileCount: 0,
          files: [],
        };

        const updated = categories.map((cat) => {
          if (cat.id === targetCatIdForSub) {
            const nextSubs = [newSubWithStats, ...cat.subCategories];
            return {
              ...cat,
              subCategoryCount: nextSubs.length,
              subCategories: nextSubs,
            };
          }
          return cat;
        });

        syncSelectedCategory(updated, targetCatIdForSub);
        setSelectedSubCategory(newSubWithStats);
        setIsCreateSubModalOpen(false);
        setNewSubName("");
        setNewSubSubtitle("");
        setNewSubDescription("");
        setSuccessMessage(`Sub category "${res.subCategory.name}" created!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.error || "Failed to create sub category.");
      }
    });
  };

  // 4. Delete Sub Category
  const handleDeleteSubCategory = async (subId: string, subName: string) => {
    if (!confirm(`Are you sure you want to delete sub category "${subName}" and all its files?`)) {
      return;
    }

    startTransition(async () => {
      const res = await deleteTemplateSubCategoryAction(subId);
      if (res.success) {
        const updated = categories.map((cat) => {
          const filteredSubs = cat.subCategories.filter((s) => s.id !== subId);
          const newFileCount = filteredSubs.reduce((acc, curr) => acc + curr.fileCount, 0);
          return {
            ...cat,
            subCategoryCount: filteredSubs.length,
            fileCount: newFileCount,
            subCategories: filteredSubs,
          };
        });

        syncSelectedCategory(updated);
        setSuccessMessage(`Sub category "${subName}" removed.`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.error || "Failed to delete sub category.");
      }
    });
  };

  // 5. Upload File to Sub Category
  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTargetSubCatId) return;

    setErrorMessage("");
    startTransition(async () => {
      const formData = new FormData();
      formData.append("file", uploadFile);
      if (uploadCustomName.trim()) {
        formData.append("name", uploadCustomName.trim());
      }

      const res = await uploadTemplateFileAction(uploadTargetSubCatId, formData);
      if (res.success && res.file) {
        const uploadedFile = res.file;
        const updated = categories.map((cat) => {
          const hasSub = cat.subCategories.some((s) => s.id === uploadTargetSubCatId);
          if (!hasSub) return cat;

          const updatedSubs = cat.subCategories.map((sub) => {
            if (sub.id === uploadTargetSubCatId) {
              const nextFiles = [uploadedFile, ...sub.files];
              return {
                ...sub,
                fileCount: nextFiles.length,
                files: nextFiles,
              };
            }
            return sub;
          });

          return {
            ...cat,
            fileCount: cat.fileCount + 1,
            subCategories: updatedSubs,
          };
        });

        syncSelectedCategory(updated);
        // Refresh selected subcategory file view
        const currentSub = updated
          .flatMap((c) => c.subCategories)
          .find((s) => s.id === uploadTargetSubCatId);
        if (currentSub) setSelectedSubCategory(currentSub);

        setIsUploadModalOpen(false);
        setUploadFile(null);
        setUploadCustomName("");
        setSuccessMessage(`File "${uploadedFile.name}" synced to Google Drive!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.error || "Failed to upload file to Google Drive.");
      }
    });
  };

  // 6. Delete File
  const handleDeleteFile = async (fileId: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) return;

    startTransition(async () => {
      const res = await deleteTemplateFileAction(fileId);
      if (res.success) {
        const updated = categories.map((cat) => {
          const updatedSubs = cat.subCategories.map((sub) => {
            const hasFile = sub.files.some((f) => f.id === fileId);
            if (!hasFile) return sub;

            const remaining = sub.files.filter((f) => f.id !== fileId);
            return {
              ...sub,
              fileCount: remaining.length,
              files: remaining,
            };
          });

          const totalFiles = updatedSubs.reduce((acc, curr) => acc + curr.fileCount, 0);
          return {
            ...cat,
            fileCount: totalFiles,
            subCategories: updatedSubs,
          };
        });

        syncSelectedCategory(updated);
        // Refresh selected subcategory file list
        if (selectedSubCategory) {
          const refreshedSub = updated
            .flatMap((c) => c.subCategories)
            .find((s) => s.id === selectedSubCategory.id);
          if (refreshedSub) setSelectedSubCategory(refreshedSub);
        }

        setSuccessMessage(`File "${fileName}" deleted.`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.error || "Failed to delete file.");
      }
    });
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return "0 KB";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const getFileBadge = (fileType: string) => {
    if (fileType === "pdf") {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 border border-rose-100 text-rose-600">
          PDF
        </span>
      );
    }
    if (fileType === "docx") {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 border border-blue-100 text-blue-600">
          DOCX
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-50 border border-slate-200 text-slate-600">
        FILE
      </span>
    );
  };

  const totalFilesCount = categories.reduce((acc, curr) => acc + curr.fileCount, 0);
  const totalSubCategoriesCount = categories.reduce((acc, curr) => acc + curr.subCategoryCount, 0);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-page-bg">
      {/* Top Header with Breadcrumbs */}
      <div className="border-b border-border bg-white px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mx-auto w-full">
          <div>
            {/* Breadcrumb Bar */}
            <nav className="flex items-center gap-1.5 text-xs font-bold text-text-muted mb-2">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubCategory(null);
                }}
                className={`flex items-center gap-1.5 hover:text-accent transition-colors bg-transparent border-0 cursor-pointer p-0 font-bold ${
                  !selectedCategory ? "text-accent font-black" : "text-text-muted"
                }`}
              >
                <Files className="w-3.5 h-3.5" />
                <span>Templates</span>
              </button>

              {selectedCategory && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <button
                    onClick={() => {
                      if (selectedCategory.subCategories.length > 0) {
                        setSelectedSubCategory(selectedCategory.subCategories[0]);
                      } else {
                        setSelectedSubCategory(null);
                      }
                    }}
                    className={`hover:text-accent transition-colors bg-transparent border-0 cursor-pointer p-0 font-bold ${
                      !selectedSubCategory ? "text-accent font-black" : "text-text-muted"
                    }`}
                  >
                    <span>{selectedCategory.name}</span>
                  </button>
                </>
              )}

              {selectedCategory && selectedSubCategory && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-text-primary font-black truncate max-w-[200px]">
                    {selectedSubCategory.name}
                  </span>
                </>
              )}
            </nav>

            <div className="flex items-center gap-3">
              {selectedCategory ? (
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubCategory(null);
                  }}
                  title="Back to All Categories"
                  className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 border border-border flex items-center justify-center text-text-primary transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <Files className="w-4 h-4" />
                </div>
              )}

              <div>
                <h1 className="text-lg font-black text-text-primary uppercase tracking-tight">
                  {selectedCategory ? selectedCategory.name : "Document Templates"}
                </h1>
                {selectedCategory && selectedCategory.description && (
                  <p className="text-xs text-text-muted font-medium line-clamp-1">
                    {selectedCategory.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {selectedCategory && (
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubCategory(null);
                }}
                className="flex items-center gap-1.5 h-9 px-3 bg-slate-100 hover:bg-slate-200 text-text-secondary font-bold text-xs rounded-lg transition-all cursor-pointer border border-border"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Categories
              </button>
            )}

            <button
              onClick={() => {
                if (selectedCategory) {
                  setTargetCatIdForSub(selectedCategory.id);
                } else if (categories.length > 0) {
                  setTargetCatIdForSub(categories[0].id);
                }
                setIsCreateSubModalOpen(true);
              }}
              disabled={categories.length === 0}
              className="flex items-center gap-2 h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-lg transition-all cursor-pointer border border-border disabled:opacity-40"
            >
              <FolderTree className="w-3.5 h-3.5 text-accent" />
              New Sub Category
            </button>

            <button
              onClick={() => setIsCreateCategoryModalOpen(true)}
              className="flex items-center gap-2 h-9 px-4 bg-accent hover:bg-accent/90 text-white font-bold text-xs uppercase tracking-wider rounded-lg  hover:scale-[1.01] transition-all cursor-pointer border-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Main Category
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-8 mx-auto w-full space-y-6">
        {/* Banner alerts */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2.5 rounded-lg text-xs font-bold "
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        )}

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-lg text-xs font-bold "
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {/* Search Bar & Summary Stats */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search categories, sub categories, or documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-white border border-border rounded-lg text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors "
            />
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-text-muted uppercase tracking-wider">
            <span>{categories.length} Main Categories</span>
            <span>•</span>
            <span>{totalSubCategoriesCount} Sub Categories</span>
            <span>•</span>
            <span className="text-accent">{totalFilesCount} Documents</span>
          </div>
        </div>

        {/* VIEW 1: Main Categories Overview (when no category is selected) */}
        {!selectedCategory && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                <Folder className="w-3.5 h-3.5 text-accent" />
                Main Categories
              </h2>
              <span className="text-[11px] text-text-muted font-bold">
                Click a category to open sub directory
              </span>
            </div>

            {/* Main Categories Grid */}
            {filteredCategories.length === 0 ? (
              <div className="bg-white border border-border rounded-xl p-10 text-center space-y-4 ">
                <div className="w-12 h-12 rounded-lg bg-slate-50 border border-border flex items-center justify-center mx-auto text-text-muted">
                  <FolderPlus className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-text-primary">No Categories Found</h3>
                  <p className="text-xs text-text-secondary max-w-md mx-auto">
                    Create a main category like "Employee", "Sales & Marketing", or "Projects" to begin organizing document templates.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateCategoryModalOpen(true)}
                  className="inline-flex items-center gap-2 h-9 px-4 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg  hover:scale-[1.01] transition-all cursor-pointer border-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Main Category
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCategories.map((category) => {
                  return (
                    <motion.div
                      key={category.id}
                      layout
                      onClick={() => {
                        setSelectedCategory(category);
                        if (category.subCategories.length > 0) {
                          setSelectedSubCategory(category.subCategories[0]);
                        } else {
                          setSelectedSubCategory(null);
                        }
                      }}
                      className="bg-white border border-border hover:border-accent rounded-xl p-4  transition-all cursor-pointer  relative overflow-hidden flex flex-col justify-between group"
                    >
                      {/* Top color indicator bar */}
                      <div
                        className="absolute top-0 left-0 right-0 h-1"
                        style={{ backgroundColor: category.color || "#10B981" }}
                      />

                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 "
                              style={{ backgroundColor: category.color || "#10B981" }}
                            >
                              <Folder className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-xs font-bold text-text-primary group-hover:text-accent transition-colors line-clamp-1">
                                  {category.name}
                                </h3>
                                {category.isPermanent && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                    Default
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                                {category.subCategoryCount} Sub Categories
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            {!category.isPermanent && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteCategory(category.id, category.name);
                                }}
                                title="Delete Main Category"
                                className="opacity-0 group-hover:opacity-100 p-1 text-text-muted hover:text-rose-600 rounded-md hover:bg-rose-50 transition-all border-0 bg-transparent cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </div>

                        {category.description ? (
                          <p className="text-xs text-text-secondary line-clamp-2 mb-3 leading-relaxed">
                            {category.description}
                          </p>
                        ) : (
                          <p className="text-xs text-text-muted italic mb-3">
                            Main company template vault category.
                          </p>
                        )}
                      </div>

                      {/* Card Footer: Document Count & Action */}
                      <div className="pt-2.5 border-t border-divider flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                          <div className="p-1 rounded bg-slate-100 text-slate-700">
                            <FileIcon className="w-3 h-3" />
                          </div>
                          <span>{category.fileCount}</span>
                          <span className="text-[11px] font-medium text-text-muted">
                            {category.fileCount === 1 ? "document" : "documents"}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-accent group-hover:underline">
                          Open Folder
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Sub Directory View for Selected Main Category */}
        {selectedCategory && (
          <div className="bg-white border border-border rounded-xl p-5 md:p-6  space-y-5">
            {/* Header of Active Category */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-divider">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubCategory(null);
                  }}
                  title="Back to All Categories"
                  className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 border border-border flex items-center justify-center text-text-primary transition-all cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 "
                  style={{ backgroundColor: selectedCategory.color || "#10B981" }}
                >
                  <Folder className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-text-primary uppercase tracking-tight">
                      {selectedCategory.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">
                      {selectedCategory.subCategoryCount} Sub Categories · {selectedCategory.fileCount} Files
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted mt-0.5 font-mono">
                    Google Drive Base Path: <code>template-documents/{selectedCategory.name}</code>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubCategory(null);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-all cursor-pointer border border-border"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  All Categories
                </button>

                <button
                  onClick={() => {
                    setTargetCatIdForSub(selectedCategory.id);
                    setIsCreateSubModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-accent text-white font-bold text-xs rounded-lg transition-all cursor-pointer border-0  hover:scale-[1.01]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Sub Category
                </button>
              </div>
            </div>

            {/* Sub Categories Tabs or Empty State */}
            {selectedCategory.subCategories.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-border border-dashed rounded-xl space-y-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-border flex items-center justify-center text-accent mx-auto ">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-text-primary">No Sub Categories Yet</h4>
                  <p className="text-xs text-text-secondary max-w-sm mx-auto mt-0.5">
                    Create a sub category (e.g. "Offer Letter", "NDA Template", "Invoice Draft") under{" "}
                    <strong>{selectedCategory.name}</strong> to upload documents.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setTargetCatIdForSub(selectedCategory.id);
                    setIsCreateSubModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg  hover:scale-[1.01] transition-all cursor-pointer border-0"
                >
                  + Add First Sub Category
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Side: Sub Categories Pill / List */}
                <div className="lg:col-span-4 space-y-2 border-r border-border pr-0 lg:pr-6">
                  <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-2 flex items-center justify-between">
                    <span>Sub Categories ({selectedCategory.subCategories.length})</span>
                  </div>

                  <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
                    {[...selectedCategory.subCategories]
                      .sort((a, b) =>
                        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
                      )
                      .map((sub) => {
                        const isSubActive = selectedSubCategory?.id === sub.id;

                      return (
                        <div
                          key={sub.id}
                          onClick={() => setSelectedSubCategory(sub)}
                          className={`flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer group ${
                            isSubActive
                              ? "bg-accent/10 border-accent text-text-primary "
                              : "bg-slate-50/70 border-border hover:bg-slate-100 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FolderTree
                              className={`w-4 h-4 shrink-0 ${
                                isSubActive ? "text-accent" : "text-slate-400 group-hover:text-accent"
                              }`}
                            />
                            <div className="truncate">
                              <p className="text-xs font-bold text-text-primary truncate">
                                {sub.name}
                              </p>
                              {sub.subtitle && (
                                <p className="text-[10px] font-semibold text-accent truncate">
                                  {sub.subtitle}
                                </p>
                              )}
                              <p className="text-[10px] text-text-muted font-medium">
                                {sub.fileCount} {sub.fileCount === 1 ? "document" : "documents"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            {!sub.isPermanent && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSubCategory(sub.id, sub.name);
                                }}
                                title="Delete Sub Category"
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-all border-0 bg-transparent cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <ChevronRight
                              className={`w-3.5 h-3.5 ${
                                isSubActive ? "text-accent" : "text-slate-300"
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Side: Documents inside Selected Sub Category */}
                <div className="lg:col-span-8 space-y-4">
                  {selectedSubCategory ? (
                    <div>
                      {/* Sub Category Header & Upload Action */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-lg border border-border">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xs font-black text-text-primary uppercase tracking-tight">
                              {selectedSubCategory.name}
                            </h3>
                            {selectedSubCategory.subtitle && (
                              <span className="text-[11px] font-bold text-accent">
                                • {selectedSubCategory.subtitle}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700">
                              {selectedSubCategory.fileCount} Documents
                            </span>
                          </div>
                          <p className="text-[10px] text-text-muted mt-0.5 font-mono">
                            Target Google Drive Folder:{" "}
                            <code>
                              template-documents/{selectedCategory.name}/{selectedSubCategory.name}
                            </code>
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setUploadTargetSubCatId(selectedSubCategory.id);
                            setIsUploadModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 h-8 px-3 bg-accent hover:bg-accent/90 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all  hover:scale-[1.01] cursor-pointer border-0"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          Upload Document
                        </button>
                      </div>

                      {/* Files Table */}
                      {selectedSubCategory.files.length === 0 ? (
                        <div className="p-8 text-center bg-white border border-border border-dashed rounded-lg space-y-3 mt-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-border flex items-center justify-center text-text-muted mx-auto ">
                            <UploadCloud className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-text-primary">
                              No files in "{selectedSubCategory.name}" yet
                            </p>
                            <p className="text-[11px] text-text-secondary mt-0.5">
                              Upload your first PDF or DOCX file (e.g. standard Offer Letter draft).
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setUploadTargetSubCatId(selectedSubCategory.id);
                              setIsUploadModalOpen(true);
                            }}
                            className="px-3 py-1.5 bg-white border border-border hover:border-accent text-accent font-bold text-xs rounded-lg  transition-all cursor-pointer"
                          >
                            Choose File to Upload
                          </button>
                        </div>
                      ) : (
                        <div className="overflow-x-auto mt-3 border border-border rounded-lg bg-white">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-divider bg-slate-50/60 text-[10px] font-black text-text-muted uppercase tracking-widest">
                                <th className="py-2.5 px-3.5">Document Name</th>
                                <th className="py-2.5 px-3.5">Type</th>
                                <th className="py-2.5 px-3.5">Size</th>
                                <th className="py-2.5 px-3.5">Date Uploaded</th>
                                <th className="py-2.5 px-3.5 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-divider text-xs">
                              {selectedSubCategory.files.map((file) => (
                                <tr
                                  key={file.id}
                                  className="hover:bg-slate-50/80 transition-colors group"
                                >
                                  <td className="py-3 px-3.5 font-bold text-text-primary flex items-center gap-2">
                                    {file.fileType === "pdf" ? (
                                      <FileText className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                    ) : (
                                      <FileSpreadsheet className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                    )}
                                    <span className="truncate max-w-xs">{file.name}</span>
                                  </td>
                                  <td className="py-3 px-3.5">{getFileBadge(file.fileType)}</td>
                                  <td className="py-3 px-3.5 text-text-muted font-mono text-[11px]">
                                    {formatFileSize(file.fileSize)}
                                  </td>
                                  <td className="py-3 px-3.5 text-text-muted">
                                    {new Date(file.createdAt).toLocaleDateString()}
                                  </td>
                                  <td className="py-3 px-3.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      {file.webViewLink && (
                                        <a
                                          href={file.webViewLink}
                                          target="_blank"
                                          rel="noreferrer"
                                          title="Open in Google Drive"
                                          className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors inline-flex"
                                        >
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      {file.downloadLink && (
                                        <a
                                          href={file.downloadLink}
                                          target="_blank"
                                          rel="noreferrer"
                                          title="Download File"
                                          className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors inline-flex"
                                        >
                                          <Download className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      <button
                                        onClick={() => handleDeleteFile(file.id, file.name)}
                                        title="Delete File"
                                        className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors border-0 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-slate-50 border border-border rounded-lg text-text-muted text-xs">
                      Please select a sub category from the left to view and upload files.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal 1: Create Main Category */}
      <AnimatePresence>
        {isCreateCategoryModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateCategoryModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative max-w-md w-full bg-white border border-border rounded-xl  p-5 md:p-6 space-y-5 z-10"
            >
              <div className="flex items-center justify-between border-b border-divider pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-accent/10 text-accent">
                    <FolderPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">
                      New Main Category
                    </h3>
                    <p className="text-[10px] text-text-muted uppercase tracking-widest font-semibold">
                      e.g. Employee, Sales, Projects
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCreateCategoryModalOpen(false)}
                  className="p-1 text-text-muted hover:text-text-primary rounded-md border-0 bg-transparent cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Main Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Employee, Finance, Projects"
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={newCatDescription}
                    onChange={(e) => setNewCatDescription(e.target.value)}
                    placeholder="Brief description of this document collection..."
                    className="w-full p-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Color Accent
                  </label>
                  <div className="flex gap-2">
                    {["#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444", "#0F172A"].map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewCatColor(c)}
                          className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                            newCatColor === c ? "scale-110 border-slate-900" : "border-transparent"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      )
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-divider">
                  <button
                    type="button"
                    onClick={() => setIsCreateCategoryModalOpen(false)}
                    className="px-4 h-9 border border-border rounded-lg text-xs font-bold text-text-secondary hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || !newCatName.trim()}
                    className="px-4 h-9 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer border-0 flex items-center gap-1.5"
                  >
                    {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Create Main Category"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: Create Sub Category */}
      <AnimatePresence>
        {isCreateSubModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateSubModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative max-w-md w-full bg-white border border-border rounded-xl  p-5 md:p-6 space-y-5 z-10"
            >
              <div className="flex items-center justify-between border-b border-divider pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                    <FolderTree className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">
                      New Sub Category
                    </h3>
                    <p className="text-[10px] text-text-muted uppercase tracking-widest font-semibold">
                      e.g. Offer Letter, NDA, Invoice Draft
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCreateSubModalOpen(false)}
                  className="p-1 text-text-muted hover:text-text-primary rounded-md border-0 bg-transparent cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSubCategory} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Parent Main Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={targetCatIdForSub}
                    onChange={(e) => setTargetCatIdForSub(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Sub Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="e.g. Offer Letter, NDA, Project Proposal"
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Subtitle (Optional)
                  </label>
                  <input
                    type="text"
                    value={newSubSubtitle}
                    onChange={(e) => setNewSubSubtitle(e.target.value)}
                    placeholder="e.g. Standard Employment Offer Drafts"
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={newSubDescription}
                    onChange={(e) => setNewSubDescription(e.target.value)}
                    placeholder="Brief description for this template group..."
                    className="w-full p-3 bg-slate-50 border border-border rounded-lg text-xs font-medium text-text-primary focus:bg-white focus:border-accent outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-divider">
                  <button
                    type="button"
                    onClick={() => setIsCreateSubModalOpen(false)}
                    className="px-4 h-9 border border-border rounded-lg text-xs font-bold text-text-secondary hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || !newSubName.trim()}
                    className="px-4 h-9 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer border-0 flex items-center gap-1.5"
                  >
                    {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Create Sub Category"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 3: Upload Template File */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUploadModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative max-w-md w-full bg-white border border-border rounded-xl  p-5 md:p-6 space-y-5 z-10"
            >
              <div className="flex items-center justify-between border-b border-divider pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">
                      Upload Template Document
                    </h3>
                    <p className="text-[10px] text-text-muted uppercase tracking-widest font-black">
                      Syncs to Google Drive Subfolder
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsUploadModalOpen(false)}
                  className="p-1 text-text-muted hover:text-text-primary rounded-md border-0 bg-transparent cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUploadFile} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Target Sub Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={uploadTargetSubCatId}
                    onChange={(e) => setUploadTargetSubCatId(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary outline-none"
                  >
                    {categories.flatMap((c) =>
                      c.subCategories.map((s) => (
                        <option key={s.id} value={s.id}>
                          {c.name} → {s.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    Document Display Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={uploadCustomName}
                    onChange={(e) => setUploadCustomName(e.target.value)}
                    placeholder="e.g. Standard 2026 Format"
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-bold text-text-primary focus:bg-white focus:border-accent outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    File (PDF, DOCX, etc.) <span className="text-rose-500">*</span>
                  </label>
                  <div className="border border-dashed border-border rounded-lg p-5 text-center hover:border-accent transition-colors bg-slate-50/50">
                    <input
                      type="file"
                      required
                      accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(e) => {
                        const files = e.target.files;
                        if (files && files[0]) {
                          setUploadFile(files[0]);
                          if (!uploadCustomName) {
                            setUploadCustomName(files[0].name.replace(/\.[^/.]+$/, ""));
                          }
                        }
                      }}
                      className="hidden"
                      id="template-file-input"
                    />
                    <label
                      htmlFor="template-file-input"
                      className="cursor-pointer flex flex-col items-center space-y-1.5"
                    >
                      <div className="w-9 h-9 rounded-lg bg-white border border-border flex items-center justify-center text-text-muted ">
                        <UploadCloud className="w-4 h-4 text-accent" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-text-primary">
                          {uploadFile ? uploadFile.name : "Click to select PDF or DOCX file"}
                        </p>
                        <p className="text-[10px] text-text-muted">
                          {uploadFile
                            ? `${formatFileSize(uploadFile.size)}`
                            : "Files sync directly to company Google Drive"}
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-divider">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(false)}
                    className="px-4 h-9 border border-border rounded-lg text-xs font-bold text-text-secondary hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending || !uploadFile}
                    className="px-4 h-9 bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer border-0 flex items-center gap-1.5"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Uploading to Drive...
                      </>
                    ) : (
                      "Upload to Google Drive"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
