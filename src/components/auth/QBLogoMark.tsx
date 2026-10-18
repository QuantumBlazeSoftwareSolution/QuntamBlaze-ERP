import React from "react";

export const QBLogoMark = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden shadow-lg shrink-0">
        <img src="/logo.png" alt="Quantum Blaze Logo" className="w-10 h-10 object-cover" />
      </div>
      <span className="font-bold text-white text-xl tracking-tight">Quantum Blaze</span>
    </div>
  );
};
