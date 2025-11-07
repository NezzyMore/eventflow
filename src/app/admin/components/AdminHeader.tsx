"use client";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Menu, UserCircle } from "lucide-react";
import { SignedIn } from "@/components/auth/SignedIn";
import { AdminSidebar } from "./AdminSidebar";
import { signOut } from "@/app/_actions/auth.actions";

function LogoutButton() {
    return (
        <form action={signOut}>
            <DropdownMenuItem asChild>
                <Button
                    variant="ghost"
                    className="w-full justify-start"
                    type="submit"
                >
                    Logout
                </Button>
            </DropdownMenuItem>
        </form>
    );
}

export function AdminHeader() {
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
            <Sheet>
                <SheetTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="shrink-0 md:hidden"
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                    <AdminSidebar />
                </SheetContent>
            </Sheet>
            <div className="w-full flex-1"></div>
            <SignedIn>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="secondary"
                            size="icon"
                            className="rounded-full"
                        >
                            <UserCircle className="h-5 w-5" />
                            <span className="sr-only">Toggle user menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <LogoutButton />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SignedIn>
        </header>
    );
}
