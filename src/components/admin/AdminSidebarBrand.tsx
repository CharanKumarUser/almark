"use client";

import { useState } from "react";
import { BrandMark } from "@/src/components/common/BrandLogo";

export function AdminSidebarBrand() {
  const [useFallback, setUseFallback] = useState(false);

  if (useFallback) {
    return (
      <div className="flex items-center gap-3">
        <BrandMark className="size-10 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-slate-900">Allmark</p>
          <p className="text-xs text-slate-500">Admin console</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <img
        src="/brand/allmark-logo.png"
        alt="Allmark"
        className="h-10 w-auto max-w-[160px] object-contain object-left"
        onError={() => setUseFallback(true)}
      />
      <p className="text-xs text-slate-500">Admin console</p>
    </div>
  );
}
