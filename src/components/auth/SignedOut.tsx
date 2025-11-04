'use client';

import { useAuthStore } from '@/store/auth.store';

export function SignedOut({ children }: { children: React.ReactNode }) {
    const { user, authInitialized } = useAuthStore();

    if (!authInitialized) {
        return null;
    }

    if (!user) {
        return <>{children}</>;
    }

    return null;
}
