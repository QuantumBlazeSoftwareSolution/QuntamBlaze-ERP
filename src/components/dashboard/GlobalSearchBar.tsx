"use client";

import { Search } from "lucide-react";
import { useSearchOverlay } from "@/hooks/useSearchOverlay";

export function GlobalSearchBar() {
  const { open } = useSearchOverlay();

  return (
    <div className="relative w-full max-w-lg hidden md:block">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sidebar-text" />
      <input
        type="text"
        placeholder="Search any ID — PRJ, CLI, INV, TSK..."
        className="w-full bg-white/[0.04] border border-sidebar-border rounded-xl focus:border-sidebar-accent focus:ring-1 focus:ring-sidebar-accent focus:outline-none pl-9 py-2 font-mono text-[13px] transition-colors placeholder:text-sidebar-text/60 text-white"
        onFocus={(e) => {
          e.target.blur(); // Prevent actual focus, trigger overlay
          open();
        }}
        onClick={open}
        readOnly // Makes it act more like a button until we build the full combobox
      />
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-70 pointer-events-none">
        <kbd className="px-1.5 py-0.5 bg-sidebar-bg rounded text-[10px] font-mono border border-sidebar-border text-sidebar-text">
          Ctrl
        </kbd>
        <span className="text-xs text-sidebar-text">+</span>
        <kbd className="px-1.5 py-0.5 bg-sidebar-bg rounded text-[10px] font-mono border border-sidebar-border text-sidebar-text">
          K
        </kbd>
      </div>
    </div>
  );
}
