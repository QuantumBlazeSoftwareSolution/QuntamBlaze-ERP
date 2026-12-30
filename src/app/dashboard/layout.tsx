"use client";

import { GlobalSearchBar } from "@/components/dashboard/GlobalSearchBar";
import { SearchProvider } from "@/hooks/useSearchOverlay";
import { SystemConfigProvider } from "@/hooks/useSystemConfig";
import { GlobalSearchOverlay } from "@/components/search/GlobalSearchOverlay";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { NotificationsPanel } from "@/components/layout/NotificationsPanel";
import { Sidebar } from "@/components/layout/Sidebar";
import { useSidebarStore } from "@/store/sidebarStore";
import { AuditLogDrawer } from "@/components/layout/AuditLogDrawer";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Grid, Headset, Menu } from "lucide-react";
import { ProfileDropdown } from "@/components/layout/ProfileDropdown";
import { AskAIWidget } from "@/components/layout/AskAIWidget";
import { RealtimeNotificationManager } from "@/components/layout/RealtimeNotificationManager";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isCollapsed, toggleCollapse } = useSidebarStore();
  const pathname = usePathname();

  return (
    <SystemConfigProvider>
      <SearchProvider>
        <div className="h-screen bg-page-bg font-sans text-text-primary antialiased selection:bg-accent/20 selection:text-accent overflow-hidden flex">
          {/* New Sidebar */}
          <Sidebar />

          <div className="flex-1 flex flex-col min-w-0 relative">
            {/* TopAppBar */}
            <header
              className={cn(
                "fixed top-0 right-0 z-40 flex items-center justify-between px-6 md:px-8 h-16 bg-sidebar-bg border-b border-sidebar-border transition-all duration-300 gap-4",
                isCollapsed ? "left-[72px]" : "left-[260px]"
              )}
            >
              {/* Left Side: Hamburger Trigger & Search */}
              <div className="flex items-center gap-4 flex-1 max-w-2xl">
                <button
                  onClick={toggleCollapse}
                  aria-label="Toggle Sidebar"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sidebar-text hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer border-0 bg-transparent shrink-0 focus:outline-none"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="flex-1 hidden md:flex">
                  <GlobalSearchBar />
                </div>
              </div>

              <div className="flex items-center gap-3 md:gap-5">
                <Link
                  href="/dashboard/call-center"
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border shrink-0",
                    pathname?.startsWith("/dashboard/call-center")
                      ? "bg-accent text-white border-accent"
                      : "bg-white/[0.06] text-sidebar-text hover:text-white hover:bg-white/[0.12] border-white/10"
                  )}
                >
                  <Headset className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Call Center</span>
                </Link>
                <NotificationBell />
                <button className="text-sidebar-text hover:text-white hover:bg-white/[0.05] transition-colors duration-200 p-2 rounded-lg">
                  <Grid className="w-5 h-5" />
                </button>
                <ProfileDropdown />
              </div>
            </header>

            {/* Main Content Stage */}
            <main
              className={cn(
                "relative pt-24 pb-12 px-8 flex-1 overflow-y-auto custom-scrollbar transition-all duration-300",
                isCollapsed ? "ml-0" : "ml-0"
              )}
            >
              {children}
            </main>
          </div>
        </div>
        <GlobalSearchOverlay />
        <NotificationsPanel />
        <AuditLogDrawer />
        <AskAIWidget />
        <RealtimeNotificationManager />
      </SearchProvider>
    </SystemConfigProvider>
  );
}
