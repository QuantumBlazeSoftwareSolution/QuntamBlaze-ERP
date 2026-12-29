"use client";

import { GlobalSearchBar } from "@/components/dashboard/GlobalSearchBar";
import { SearchProvider } from "@/hooks/useSearchOverlay";
import { SystemConfigProvider } from "@/hooks/useSystemConfig";
import { GlobalSearchOverlay } from "@/components/search/GlobalSearchOverlay";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { NotificationsPanel } from "@/components/layout/NotificationsPanel";
<<<<<<< HEAD
import { NewProjectModal } from "@/components/projects/NewProjectModal";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
=======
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
>>>>>>> vihanga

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
<<<<<<< HEAD

          <div className="flex flex-col gap-1 flex-1 overflow-y-auto px-4">
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-accent bg-accent/10 border-r-2 border-accent shadow-[0_0_12px_rgba(0,229,255,0.15)] group transition-all">
              <LayoutDashboard className="w-5 h-5 fill-current" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Dashboard</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <PenTool className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Operations</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <Box className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Logistics</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <Grid className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Analytics</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <Users className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Workforce</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <Shield className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Audit</span>
            </a>
          </div>

          <div className="px-4 mt-auto flex flex-col gap-1">
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <HelpCircle className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Support</span>
            </a>
            <a href="#" className="flex items-center gap-4 px-4 py-2.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all duration-300 group">
              <Settings className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase">Settings</span>
            </a>
          </div>
        </nav>

        {/* TopAppBar */}
        <header className="fixed top-0 right-0 left-0 z-30 flex items-center justify-between px-8 h-16 md:pl-[288px] bg-bg-surface/80 backdrop-blur-md border-b border-border">
          <div className="flex items-center gap-4 md:hidden">
            <span className="text-2xl font-black tracking-tighter text-accent">Quantum Blaze</span>
          </div>

          <div className="flex-1 flex items-center max-w-2xl hidden md:flex">
            <GlobalSearchBar />
          </div>

          <div className="flex items-center gap-6">
            <NotificationBell />
            <button className="text-text-secondary hover:bg-bg-card transition-colors duration-200 p-2 rounded-full">
              <Grid className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden border border-border ml-2 bg-bg-card flex items-center justify-center text-xs font-bold text-text-secondary uppercase">
              AJ
            </div>
          </div>
        </header>

        {/* Main Content Stage */}
        <main className="relative z-10 pt-24 pb-8 px-8 md:pl-[calc(256px+32px)]">
          {children}
        </main>
      </div>
      <GlobalSearchOverlay />
      <NotificationsPanel />
      <NewProjectModal />
      <TaskDetailPanel />
    </SearchProvider>
=======
        </div>
        <GlobalSearchOverlay />
        <NotificationsPanel />
        <AuditLogDrawer />
        <AskAIWidget />
        <RealtimeNotificationManager />
      </SearchProvider>
    </SystemConfigProvider>
>>>>>>> vihanga
  );
}
