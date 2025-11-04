import type { User } from "@supabase/supabase-js";
import { create } from "zustand";
import type { Database } from "@/types/supabase"; // Import our new types

interface AuthState {
    user: User | null;
    profile: Database["public"]["Tables"]["profiles"]["Row"] | null;
    authInitialized: boolean;
    setUser: (user: User | null) => void;
    setProfile: (
        profile: Database["public"]["Tables"]["profiles"]["Row"] | null
    ) => void;
    setAuthInitialized: (initialized: boolean) => void;
    fetchProfile: (userId: string) => Promise<void>;
}

// We are importing this client. We will create this file next.
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    profile: null,
    authInitialized: false,
    setUser: (user) => set({ user }),
    setProfile: (profile) => set({ profile }),
    setAuthInitialized: (initialized) => set({ authInitialized: initialized }),

    // This is the magic function that gets the role
    fetchProfile: async (userId: string) => {
        try {
            // 1. We query the 'profiles' table
            const { data: profile, error } = await supabase
                .from("profiles")
                .select("*") // Get all columns
                .eq("id", userId) // Where the 'id' matches the user's ID
                .single(); // We expect only one row

            if (error) {
                console.error("Error fetching profile:", error.message);
                set({ profile: null });
                return;
            }

            // 2. We save the profile (which includes the role) in our store
            if (profile) {
                set({ profile });
            }
        } catch (e) {
            console.error(e);
            set({ profile: null });
        }
    },
}));
