'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, authInitialized } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (authInitialized && isAuthenticated) {
            router.push('/');
        }
    }, [authInitialized, isAuthenticated, router]);

    if (!authInitialized || (authInitialized && isAuthenticated)) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return <>{children}</>;
}
