"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    Users,
    Calendar,
    List,
    CreditCard,
    Banknote,
} from "lucide-react";
import { AppLogo } from "@/components/shared/AppLogo";
import { RoleProtected } from "@/components/auth/RoleProtected";
import { cn } from "@/lib/utils";

// --- Import the new Shadcn Sidebar components ---
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar";
// --- (We no longer need the generic Shadcn `Button`) ---

// Define our links in an array (this stays the same)
const adminLinks = [
    {
        href: "/admin",
        label: "Dashboard",
        icon: Home,
    },
    {
        href: "/admin/users",
        label: "Users",
        icon: Users,
    },
    {
        href: "/admin/events",
        label: "Events",
        icon: Calendar,
    },
    {
        href: "/admin/categories",
        label: "Categories",
        icon: List,
    },
    {
        href: "/admin/bookings",
        label: "Bookings",
        icon: Banknote,
    },
    {
        href: "/admin/payments",
        label: "Payments",
        icon: CreditCard,
    },
    {
        href: "/admin/payouts",
        label: "Payouts",
        icon: Banknote,
    },
];

export function AdminSidebar() {
    // Get the current path from Next.js (stays the same)
    const pathname = usePathname();

    return (
        // The root is now the <Sidebar> component.

        <Sidebar>
            {/* Use the dedicated <SidebarHeader> for the logo */}
            <SidebarHeader>
                <AppLogo href="/admin" />
            </SidebarHeader>

            {/* <SidebarContent> makes the links scrollable */}
            <SidebarContent>
                {/* We wrap the entire nav in RoleProtected, just as before */}
                <RoleProtected allowedRoles={["admin"]}>
                    {/* <SidebarGroup> creates a new section */}
                    <SidebarGroup>
                        <SidebarGroupContent>
                            {/* <SidebarMenu> holds the list of links */}
                            <SidebarMenu>
                                {/* Map over the links array */}
                                {adminLinks.map((link) => {
                                    // Check if this link is the active one
                                    const isActive = pathname === link.href;
                                    const Icon = link.icon; // Get the icon component

                                    return (
                                        // <SidebarMenuItem> is the list item
                                        <SidebarMenuItem key={link.label}>
                                            {/* <SidebarMenuButton> is the actual link/button */}
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                            >
                                                <Link href={link.href}>
                                                    <Icon />
                                                    {/* The <span> is important for handling the collapsed state */}
                                                    <span>{link.label}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </RoleProtected>
            </SidebarContent>
            {/* We could add a <SidebarFooter> here if needed */}
        </Sidebar>
    );
}
