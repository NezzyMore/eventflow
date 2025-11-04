'use client';

import { useAuthStore } from '@/store/auth.store';

export const useUser = () => {
    const { profile } = useAuthStore();
    return { profile, role: profile?.role };
};
