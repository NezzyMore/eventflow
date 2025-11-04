"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, authInitialized } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
        if (authInitialized && !user) {
            router.push("/sign-in");
        }
    }, [authInitialized, user, router]);

    if (!authInitialized) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (authInitialized && user) {
        return <>{children}</>;
    }

    return null;
}
