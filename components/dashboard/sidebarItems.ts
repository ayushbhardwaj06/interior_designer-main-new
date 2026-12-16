import {
  ClipboardList,
  Images,
  Inbox,
  LayoutDashboard,
  Mail,
  NotebookPen,
  Package,
  SquareKanban,
  Tags,
  type LucideIcon,
} from "lucide-react";

export type SidebarItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Match the path exactly instead of also matching child routes. */
  exact?: boolean;
};

export const sidebarItems: SidebarItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Contacts",
    href: "/dashboard/contact",
    icon: Inbox,
  },
  {
    title: "Newsletter",
    href: "/dashboard/newsletter",
    icon: Mail,
  },
  {
    title: "Media",
    href: "/dashboard/media",
    icon: Images,
  },
  {
    title: "Categories",
    href: "/dashboard/categories",
    icon: Tags,
  },
  {
    title: "Products",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    title: "Blog",
    href: "/dashboard/blog",
    icon: NotebookPen,
  },
  {
    title: "Enquiries",
    href: "/dashboard/enquiries",
    icon: ClipboardList,
  },
  {
    title: "Pipeline",
    href: "/dashboard/leads",
    icon: SquareKanban,
  },
];
