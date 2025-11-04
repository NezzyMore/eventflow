'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getURL } from '@/lib/auth/utils';

export async function signUpWithEmail(formData: FormData) {
    const supabase = await createClient();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const { error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        return { error: 'Could not authenticate user.' };
    }

    revalidatePath('/');
    redirect('/');
}

export async function signInWithEmail(formData: FormData) {
    const supabase = await createClient();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: 'Invalid email or password.' };
    }

    revalidatePath('/');
    redirect('/');
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/sign-in');
}

export async function resetPasswordForEmail(formData: FormData) {
    const supabase = await createClient();
    const email = formData.get('email') as string;

    const redirectTo = getURL('/auth/callback?next=/auth/reset-password');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
    });

    if (error) {
        return { error: 'Could not send password reset link.' };
    }

    return { message: 'Password reset link sent. Check your email.' };
}

export async function updatePassword(formData: FormData) {
    const supabase = await createClient();
    const password = formData.get('password') as string;

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
        return { error: 'Could not update password. Link may be invalid or expired.' };
    }

    redirect('/sign-in');
}