"use client";

import { useEffect, type ReactNode } from "react";

export function AdminLightLock({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.classList.add("light");
  }, []);

  return <div className="min-h-screen bg-[#eef2f7] text-slate-800 antialiased">{children}</div>;
}
