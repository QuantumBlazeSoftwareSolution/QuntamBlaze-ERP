"use client";

import React, { useState, useTransition } from "react";
import {
  Folder,
  FileText,
  UploadCloud,
  FolderPlus,
  RefreshCw,
  Search,
  ChevronRight,
  ExternalLink,
  Download,
  Trash2,
  AlertCircle,
  File,
  Image as ImageIcon,
  FileSpreadsheet,
  FileCode,
  HardDrive,
  ArrowLeft,
  X,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  GDriveVaultItem,
  getGDriveVaultContentsAction,
  createGDriveVaultFolderAction,
  deleteGDriveVaultItemAction,
} from "@/app/actions/gdriveActions";

interface FolderCrumb {
  id: string;
  name: string;
}

interface VaultPageClientProps {
  initialBaseFolderId?: string;
  initialBaseFolderName?: string;
  initialIsConnected: boolean;
  initialItems: GDriveVaultItem[];
  initialError?: string;
}

export function VaultPageClient({
  initialBaseFolderId,
  initialBaseFolderName,
  initialIsConnected,
  initialItems,
  initialError,
}: VaultPageClientProps) {
  const [isConnected] = useState(initialIsConnected);
  const [items, setItems] = useState<GDriveVaultItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState(initialError || "");
  const [successMessage, setSuccessMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  // Navigation Breadcrumb history
  const [crumbs, setCrumbs] = useState<FolderCrumb[]>([
    {
      id: initialBaseFolderId || "root",
      name: initialBaseFolderName || "Vault Root",
    },
  ]);

  const activeFolder = crumbs[crumbs.length - 1];

  // Folder creation modal state
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Delete modal state
  const [itemToDelete, setItemToDelete] = useState<GDriveVaultItem | null>(null);

  // Navigate into a subfolder
  const handleOpenFolder = (folder: GDriveVaultItem) => {
    startTransition(async () => {
      setErrorMessage("");
      const res = await getGDriveVaultContentsAction(folder.id);
      if (res.success) {
        setItems(res.items);
        setCrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
      } else {
        setErrorMessage(res.error || "Failed to open folder.");
      }
    });
  };

  // Navigate back to a specific crumb in path
  const handleNavigateToCrumb = (index: number) => {
    if (index === crumbs.length - 1) return;
    const targetCrumb = crumbs[index];
    startTransition(async () => {
      setErrorMessage("");
      const res = await getGDriveVaultContentsAction(targetCrumb.id);
      if (res.success) {
        setItems(res.items);
        setCrumbs((prev) => prev.slice(0, index + 1));
      } else {
        setErrorMessage(res.error || "Failed to load folder.");
      }
    });
  };

  // Refresh current folder
  const handleRefresh = () => {
    startTransition(async () => {
      setErrorMessage("");
      const res = await getGDriveVaultContentsAction(activeFolder.id);
      if (res.success) {
        setItems(res.items);
        setSuccessMessage("Folder updated.");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.error || "Failed to refresh folder.");
      }
    });
  };

  // Create Subfolder
  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    startTransition(async () => {
      const res = await createGDriveVaultFolderAction(newFolderName, activeFolder.id);
      if (res.success) {
        setIsCreateFolderOpen(false);
        setNewFolderName("");
        setSuccessMessage(`Folder "${newFolderName}" created.`);
        setTimeout(() => setSuccessMessage(""), 3000);
        // Reload folder contents
        const refreshed = await getGDriveVaultContentsAction(activeFolder.id);
        if (refreshed.success) setItems(refreshed.items);
      } else {
        setErrorMessage(res.error || "Failed to create folder.");
      }
    });
  };

  // Delete Item
  const handleDeleteConfirm = () => {
    if (!itemToDelete) return;
    startTransition(async () => {
      const res = await deleteGDriveVaultItemAction(itemToDelete.id);
      if (res.success) {
        setItemToDelete(null);
        setSuccessMessage(`"${itemToDelete.name}" deleted.`);
        setTimeout(() => setSuccessMessage(""), 3000);
        // Reload folder contents
        const refreshed = await getGDriveVaultContentsAction(activeFolder.id);
        if (refreshed.success) setItems(refreshed.items);
      } else {
        setErrorMessage(res.error || "Failed to delete item.");
      }
    });
  };

  // Filter items by search query
  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const folderCount = filteredItems.filter((i) => i.isFolder).length;
  const fileCount = filteredItems.filter((i) => !i.isFolder).length;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-page-bg">
      {/* Top Header */}
      <div className="border-b border-border bg-white px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mx-auto w-full">
          <div>
            {/* Breadcrumb Bar */}
            <nav className="flex items-center gap-1.5 text-xs font-normal text-text-muted mb-2 overflow-x-auto scrollbar-hide">
              <span className="flex items-center gap-1.5 text-text-muted">
                <HardDrive className="w-3.5 h-3.5" />
                Google Drive
              </span>

              {crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1;
                return (
                  <React.Fragment key={crumb.id}>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <button
                      onClick={() => handleNavigateToCrumb(idx)}
                      disabled={isLast}
                      className={`font-normal transition-colors bg-transparent border-0 cursor-pointer p-0 whitespace-nowrap ${
                        isLast
                          ? "text-text-primary font-medium"
                          : "text-text-muted hover:text-accent"
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              {crumbs.length > 1 ? (
                <button
                  onClick={() => handleNavigateToCrumb(crumbs.length - 2)}
                  title="Go Up One Level"
                  className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 border border-border flex items-center justify-center text-text-primary transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <HardDrive className="w-4 h-4" />
                </div>
              )}

              <div>
                <h1 className="text-lg font-bold text-text-primary tracking-tight">
                  {activeFolder.name}
                </h1>
                <p className="text-xs text-text-muted font-normal">
                  Live synchronized files and folders from Google Drive
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRefresh}
              disabled={isPending}
              title="Refresh Vault Contents"
              className="flex items-center justify-center w-9 h-9 bg-white hover:bg-slate-50 text-text-secondary border border-border rounded-lg transition-all cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => setIsCreateFolderOpen(true)}
              className="flex items-center gap-1.5 h-9 px-3.5 bg-white hover:bg-slate-50 text-text-primary border border-border font-medium text-xs rounded-lg transition-all cursor-pointer shadow-sm"
            >
              <FolderPlus className="w-3.5 h-3.5 text-accent" />
              New Subfolder
            </button>
          </div>
        </div>
      </div>

      {/* Main Vault Content */}
      <div className="flex-1 p-6 md:p-8 mx-auto w-full space-y-5">
        {/* Alerts */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-rose-800">Notice</p>
              <p className="text-[11px] text-rose-600 mt-0.5">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage("")}
              className="p-1 text-rose-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-normal">
            {successMessage}
          </div>
        )}

        {/* Not connected state warning */}
        {!isConnected && (
          <div className="p-6 bg-white border border-border rounded-2xl text-center space-y-3">
            <HardDrive className="w-8 h-8 text-text-muted mx-auto" />
            <h3 className="text-sm font-semibold text-text-primary">Google Drive Not Connected</h3>
            <p className="text-xs text-text-muted max-w-md mx-auto leading-relaxed">
              To view, upload, and sync documents across your team, please connect Google Drive in Settings.
            </p>
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-2 h-9 px-4 bg-accent hover:bg-accent/90 text-white font-medium text-xs rounded-lg transition-all"
            >
              Configure Google Drive
            </Link>
          </div>
        )}

        {/* Search & Counter Row */}
        {isConnected && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Filter files or subfolders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 bg-white border border-border rounded-lg text-xs font-normal text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 text-xs font-normal text-text-muted">
              <span>{folderCount} Folders</span>
              <span>•</span>
              <span>{fileCount} Files</span>
            </div>
          </div>
        )}

        {/* Contents Grid & Table */}
        {isConnected && (
          <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
            {filteredItems.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <Folder className="w-8 h-8 text-text-muted mx-auto" />
                <p className="text-xs text-text-muted font-normal">
                  {searchQuery ? "No matching files or folders found." : "This folder is empty."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (item.isFolder) handleOpenFolder(item);
                    }}
                    className={`flex items-center justify-between p-3.5 sm:px-6 transition-colors ${
                      item.isFolder
                        ? "hover:bg-slate-50 cursor-pointer"
                        : "hover:bg-slate-50/50"
                    }`}
                  >
                    {/* Left: Icon & Name */}
                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-4">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 text-slate-600 shrink-0">
                        {item.isFolder ? (
                          <Folder className="w-4 h-4 text-accent" />
                        ) : (
                          getFileIcon(item.mimeType)
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-text-primary truncate">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-text-muted font-normal">
                          {item.isFolder
                            ? "Folder"
                            : `${item.size || "Unknown size"} • ${formatMimeType(item.mimeType)}`}
                        </p>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {!item.isFolder && item.webViewLink && (
                        <a
                          href={item.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View on Google Drive"
                          className="p-1.5 text-text-muted hover:text-accent rounded-md hover:bg-slate-100 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {!item.isFolder && item.webContentLink && (
                        <a
                          href={item.webContentLink}
                          title="Download"
                          className="p-1.5 text-text-muted hover:text-accent rounded-md hover:bg-slate-100 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {item.isFolder && (
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setItemToDelete(item);
                        }}
                        title="Delete from Vault"
                        className="p-1.5 text-text-muted hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors border-0 bg-transparent cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Create Subfolder */}
      <AnimatePresence>
        {isCreateFolderOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateFolderOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white border border-border rounded-2xl shadow-xl overflow-hidden p-6 z-10 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-text-primary">New Subfolder</h3>
                <button
                  onClick={() => setIsCreateFolderOpen(false)}
                  className="p-1 text-text-muted hover:text-text-primary bg-transparent border-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateFolder} className="space-y-4">
                <div>
                  <label className="text-xs text-text-muted block mb-1">Folder Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Legal Documents, Invoices..."
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-50 border border-border rounded-lg text-xs font-normal text-text-primary focus:bg-white focus:border-accent outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateFolderOpen(false)}
                    className="px-3 h-8 text-xs font-normal text-text-secondary hover:bg-slate-100 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex items-center gap-1.5 px-3.5 h-8 bg-accent text-white font-medium text-xs rounded-lg hover:bg-accent/90 transition-all border-0 cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                    Create Folder
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Delete Confirmation */}
      <AnimatePresence>
        {itemToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setItemToDelete(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white border border-border rounded-2xl shadow-xl overflow-hidden p-6 z-10 space-y-4"
            >
              <h3 className="text-sm font-semibold text-text-primary">Delete Item?</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Are you sure you want to delete <strong>{itemToDelete.name}</strong> from Google Drive? This action cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemToDelete(null)}
                  className="px-3 h-8 text-xs font-normal text-text-secondary hover:bg-slate-100 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  disabled={isPending}
                  className="flex items-center gap-1.5 px-3.5 h-8 bg-rose-600 text-white font-medium text-xs rounded-lg hover:bg-rose-700 transition-all border-0 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getFileIcon(mimeType: string) {
  if (mimeType.includes("image")) return <ImageIcon className="w-4 h-4 text-emerald-600" />;
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel") || mimeType.includes("csv"))
    return <FileSpreadsheet className="w-4 h-4 text-emerald-700" />;
  if (mimeType.includes("json") || mimeType.includes("javascript") || mimeType.includes("typescript"))
    return <FileCode className="w-4 h-4 text-blue-600" />;
  if (mimeType.includes("pdf")) return <FileText className="w-4 h-4 text-rose-600" />;
  return <File className="w-4 h-4 text-slate-500" />;
}

function formatMimeType(mimeType: string): string {
  if (mimeType === "application/pdf") return "PDF";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) return "Spreadsheet";
  if (mimeType.includes("word") || mimeType.includes("document")) return "Document";
  if (mimeType.startsWith("image/")) return "Image";
  return "File";
}
