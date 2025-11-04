import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

    console.log("supabase url", supabaseUrl);
    console.log("supabase anon key", supabaseAnonKey);

    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error(
            "Supabase URL and/or anonymous key are not defined in environment variables."
        );
    }

    return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
