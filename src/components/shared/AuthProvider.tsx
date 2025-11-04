"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { createClient } from "@/lib/supabase/client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { setUser, setAuthInitialized, fetchProfile } = useAuthStore();
    const supabase = createClient();

    useEffect(() => {
        const getInitialSession = async () => {
            try {
                const {
                    data: { session },
                } = await supabase.auth.getSession();

                if (session) {
                    setUser(session.user);
                    await fetchProfile(session.user.id);
                }
            } catch (error) {
                console.error("Error getting initial session:", error);
            } finally {
                setAuthInitialized(true);
            }
        };

        getInitialSession();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id);
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [supabase, setUser, setAuthInitialized, fetchProfile]);

    return <>{children}</>;
}
