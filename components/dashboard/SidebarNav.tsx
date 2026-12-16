"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { sidebarItems } from "./sidebarItems";
import { cn } from "@/lib/utils";

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu className="flex flex-col gap-1.5">
      {sidebarItems.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <SidebarMenuItem key={item.href} className="">
            <SidebarMenuButton
              isActive={active}
              tooltip={item.title}
              className="h-11 rounded-xl px-3 text-[0.95rem] text-ink-soft transition-all duration-200 hover:bg-cream hover:text-ink hover:shadow-[0_2px_8px_rgba(27,24,20,0.06)] data-active:bg-sage-deep data-active:text-cream data-active:shadow-[0_6px_16px_rgba(94,97,84,0.25)] data-active:hover:bg-sage-deep data-active:hover:text-cream"
              render={
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                />
              }
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                  active
                    ? "bg-cream/20 text-cream"
                    : "bg-cream text-sage-deep shadow-[0_1px_4px_rgba(27,24,20,0.06)]",
                )}
              >
                <item.icon aria-hidden="true" />
              </span>
              <span>{item.title}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "ml-auto size-1.5 shrink-0 rounded-full bg-brass transition-opacity group-data-[collapsible=icon]:hidden",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
