"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Download, Users, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HRNavbar } from "@/components/hr/HRNavbar";
import { EmployeeFilters } from "@/components/hr/employees/EmployeeFilters";
import { EmployeeGrid } from "@/components/hr/employees/EmployeeGrid";
import { EmployeeListTable } from "@/components/hr/employees/EmployeeListTable";
import { OrgChart } from "@/components/hr/employees/OrgChart";
import { AddEmployeeDrawer } from "@/components/hr/employees/AddEmployeeDrawer";
import { EmployeeCreationSelectorModal } from "@/components/hr/employees/EmployeeCreationSelectorModal";
import * as XLSX from "xlsx";
import { Department } from "@/lib/db/schema";

interface EmployeeDirectoryClientProps {
  employees: any[];
  departments: Department[];
}

export function EmployeeDirectoryClient({ employees, departments }: EmployeeDirectoryClientProps) {
  const [view, setView] = useState<"grid" | "list" | "chart">("grid");
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isSelectorModalOpen, setIsSelectorModalOpen] = useState(false);
  const [prefillData, setPrefillData] = useState<any>(null);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const filteredEmployees = employees.filter((emp) => {
    const query = searchQuery.toLowerCase();
    const nameMatches = (emp.name || "").toLowerCase().includes(query);
    const idMatches = (emp.id || "").toLowerCase().includes(query);
    const roleMatches = (emp.role || "").toLowerCase().includes(query);
    const searchMatches = nameMatches || idMatches || roleMatches;

    const deptMatches = !selectedDepartment || emp.department === selectedDepartment;
    const statusMatches = !selectedStatus || emp.status === selectedStatus;

    return searchMatches && deptMatches && statusMatches;
  });

  const handleExportExcel = () => {
    setIsExportingExcel(true);
    setTimeout(() => {
      try {
        const formattedData = employees.map((emp) => ({
          "Employee ID": emp.id || "",
          "First Name": emp.firstName || "",
          "Last Name": emp.lastName || "",
          "Full Name": emp.name || `${emp.firstName || ""} ${emp.lastName || ""}`.trim(),
          Email: emp.email || "",
          Phone: emp.phone || "",
          "NIC / Passport": emp.nic || "",
          Department: emp.department || "",
          "Job Title": emp.role || "",
          "Functional Role": emp.employeeRole || "",
          Status: emp.status || "Active",
          "Join Date": emp.joinDate ? new Date(emp.joinDate).toLocaleDateString() : "",
        }));

        const worksheet = XLSX.utils.json_to_sheet(formattedData);
        const colWidths = [
          { wch: 15 },
          { wch: 15 },
          { wch: 15 },
          { wch: 25 },
          { wch: 30 },
          { wch: 18 },
          { wch: 18 },
          { wch: 18 },
          { wch: 20 },
          { wch: 18 },
          { wch: 12 },
          { wch: 15 },
        ];
        worksheet["!cols"] = colWidths;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Employee Directory");
        XLSX.writeFile(
          workbook,
          `Employee_Directory_${new Date().toISOString().slice(0, 10)}.xlsx`
        );
      } catch (err) {
        console.error("Excel export failed:", err);
      } finally {
        setIsExportingExcel(false);
      }
    }, 800);
  };

  const handleExportCsv = () => {
    setIsExportingCsv(true);
    setTimeout(() => {
      try {
        const headers = [
          "Employee ID",
          "Full Name",
          "Email",
          "Phone",
          "Department",
          "Job Title",
          "Functional Role",
          "Status",
          "Join Date",
        ];
        const rows = employees.map((emp) => [
          emp.id || "",
          emp.name || "",
          emp.email || "",
          emp.phone || "",
          emp.department || "",
          emp.role || "",
          emp.employeeRole || "",
          emp.status || "",
          emp.joinDate ? new Date(emp.joinDate).toLocaleDateString() : "",
        ]);

        const csvContent =
          "\uFEFF" +
          [
            headers.join(","),
            ...rows.map((e) => e.map((val) => `"${val.replace(/"/g, '""')}"`).join(",")),
          ].join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute(
          "download",
          `Employee_Directory_${new Date().toISOString().slice(0, 10)}.csv`
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        console.error("CSV export failed:", err);
      } finally {
        setIsExportingCsv(false);
      }
    }, 800);
  };

  // Compute dept stats from real data
  const deptCounts = employees.reduce((acc: Record<string, number>, e) => {
    const dept = e.department || "Other";
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  const topDepts = Object.entries(deptCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const deptColors = [
    "border-blue-500",
    "border-violet-500",
    "border-pink-500",
    "border-emerald-500",
  ];

  return (
    <div className="flex-1 bg-[#F8FAFC] min-h-screen flex flex-col">
      <HRNavbar />

      <div className="p-8 max-w-[1600px] mx-auto w-full flex-1">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-[#0F172A] text-2xl font-bold">Employee Directory</h1>
              <div className="bg-[#10B981]/10 text-[#10B981] text-[10px] font-bold px-2 py-0.5 rounded border border-[#10B981]/20 uppercase tracking-widest flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                {employees.length} Active
              </div>
            </div>
            <p className="text-[#475569] text-sm mt-1">
              Search, filter and manage your global workforce.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportExcel}
              disabled={isExportingExcel}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-bold text-[#475569] hover:bg-[#F1F5F9] transition-all bg-white shadow-sm cursor-pointer",
                isExportingExcel && "opacity-70 cursor-not-allowed"
              )}
            >
              {isExportingExcel ? (
                <Loader2 className="w-4 h-4 text-[#94A3B8] animate-spin" />
              ) : (
                <Download className="w-4 h-4 text-[#94A3B8]" />
              )}
              <span>{isExportingExcel ? "Exporting..." : "Export Directory"}</span>
            </button>
            <button
              onClick={() => setIsSelectorModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] text-white text-sm font-bold shadow-lg shadow-[#10B981]/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Employee</span>
            </button>
          </div>
        </div>

        {/* Stats Summary Header */}
        {view !== "chart" && (
          <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
            {topDepts.map(([dept, count], i) => (
              <QuickStat
                key={dept}
                label={dept}
                value={String(count)}
                color={deptColors[i] || "border-slate-500"}
              />
            ))}
          </div>
        )}

        {/* Filters & View Switcher */}
        <EmployeeFilters
          view={view}
          setView={setView}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExportingCsv}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedDepartment={selectedDepartment}
          setSelectedDepartment={setSelectedDepartment}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          departments={departments}
        />

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {view === "grid" && <EmployeeGrid employees={filteredEmployees} />}
            {view === "list" && <EmployeeListTable employees={filteredEmployees} />}
            {view === "chart" && <OrgChart />}
          </motion.div>
        </AnimatePresence>
      </div>

      <AddEmployeeDrawer
        isOpen={isAddDrawerOpen}
        onClose={() => {
          setIsAddDrawerOpen(false);
          setPrefillData(null);
        }}
        prefillData={prefillData}
        departments={departments}
      />

      <EmployeeCreationSelectorModal
        isOpen={isSelectorModalOpen}
        onClose={() => setIsSelectorModalOpen(false)}
        onSelectScratch={() => {
          setIsSelectorModalOpen(false);
          setPrefillData(null);
          setIsAddDrawerOpen(true);
        }}
        onSelectCandidate={(data) => {
          setIsSelectorModalOpen(false);
          setPrefillData(data);
          setIsAddDrawerOpen(true);
        }}
      />
    </div>
  );
}

function QuickStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className={cn("bg-white p-4 rounded-2xl border-l-4 shadow-sm", color)}>
      <p className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest">{label}</p>
      <p className="text-xl font-black text-[#0F172A] mt-1">{value}</p>
    </div>
  );
}
