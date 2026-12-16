import React from "react";
import { SidebarTrigger } from "../ui/sidebar";

export default function AppHeader() {
  return (
    <header className="sticky top-2 mx-2 z-40 flex items-center justify-between rounded-md border backdrop-blur-xs bg-cream/80 p-2 shadow-sm">
      <SidebarTrigger />
    </header>
  );
}
