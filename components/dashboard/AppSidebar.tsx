import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from "../ui/sidebar";
import Logo from "../layout/Logo";
import { LogoutButton } from "../auth/LogoutButton";
import SidebarNav from "./SidebarNav";

export default function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader className="flex items-start justify-center w-full">
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase">Studio</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarNav />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-3 border-t border-ink/10 bg-parchment/50 p-3">
        <div className="rounded-xl border border-brass/30 bg-cream p-3.5 group-data-[collapsible=icon]:hidden">
          <p className="font-display text-sm tracking-[-0.01em] text-ink">
            Kalptaru workspace
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Website, products, gallery and leads — all in one place.
          </p>
        </div>
        <LogoutButton />
      </SidebarFooter>
    </Sidebar>
  );
}
