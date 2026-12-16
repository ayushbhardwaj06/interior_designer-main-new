import React from "react";
import { ThemeProvider } from "./ThemeProvider";
import TanstackProvider from "./TanstackProvider";
import ToolTipProvider from "./TooltipProvider";
import { Toaster } from "@/components/ui/sonner";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <TanstackProvider>
        <ToolTipProvider>
          {children}
          <Toaster position="top-right" richColors />
        </ToolTipProvider>
      </TanstackProvider>
    </ThemeProvider>
  );
}
