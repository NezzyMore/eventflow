'use client';

import { useAuthStore } from '@/store/auth.store';
import type { Database } from '@/types/supabase';

export type UserRole = Database["public"]["Enums"]["user_role"];

interface RoleProtectedProps {
    children: React.ReactNode;
    allowedRoles: UserRole[];
}

export function RoleProtected({ children, allowedRoles }: RoleProtectedProps) {
    const { profile, authInitialized } = useAuthStore();

    if (!authInitialized) {
        return null;
    }

    if (!profile) {
        return null;
    }

    const hasPermission = allowedRoles.includes(profile.role);

    if (hasPermission) {
        return <>{children}</>;
    }

    return null;
}
