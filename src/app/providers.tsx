"use client";

import type { ReactNode } from "react";
import { AppStateProvider } from "@/src/components/app-state";
import { OwnerAuthProvider } from "@/src/components/owner-auth";
import { ThemeProvider } from "@/src/components/theme-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="light" storageKey="allmark-theme">
      <OwnerAuthProvider>
        <AppStateProvider>{children}</AppStateProvider>
      </OwnerAuthProvider>
    </ThemeProvider>
  );
}
