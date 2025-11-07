"use server";

import { createClient } from "@/lib/supabase/server";
import { unstable_noStore as noStore } from "next/cache";

export async function getAdminDashboardStats() {
    noStore();
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Not authorized");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (!profile || profile.role !== "admin") {
        throw new Error("Not authorized");
    }

    const [
        { count: userCount },
        { count: eventCount },
        { count: bookingCount },
        { data: totalRevenueData },
    ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("events").select("*", { count: "exact", head: true }),
        supabase
            .from("bookings")
            .select("*", { count: "exact", head: true })
            .eq("status", "confirmed"),
        supabase
            .from("payments")
            .select("total_amount")
            .eq("status", "completed"),
    ]);

    const totalRevenue =
        totalRevenueData?.reduce(
            (acc, payment) => acc + payment.total_amount,
            0
        ) ?? 0;

    return {
        userCount: userCount ?? 0,
        eventCount: eventCount ?? 0,
        bookingCount: bookingCount ?? 0,
        totalRevenue,
    };
}

export async function getRecentBookings() {
    noStore();
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Not authorized");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (!profile || profile.role !== "admin") {
        throw new Error("Not authorized");
    }

    const { data: bookings, error } = await supabase
        .from("bookings")
        .select()
        .order("created_at", { ascending: false })
        .limit(5);

    if (error) {
        console.error("Error fetching recent bookings:", error);
        return [];
    }

    return bookings;
}
