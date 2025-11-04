'use client';

import { useAuthStore } from '@/store/auth.store';

export const useAuth = () => {
    const { user, authInitialized } = useAuthStore();
    return { user, authInitialized, isAuthenticated: !!user };
};
