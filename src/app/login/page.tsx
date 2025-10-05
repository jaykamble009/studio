'use client';
import { LoginForm } from '@/components/auth/login-form';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // On component mount, check if an admin is already logged in
        const adminId = localStorage.getItem('adminId');
        if (adminId) {
            router.replace('/admin');
        } else {
            setIsLoading(false);
        }
    }, [router]);

    // Prevents the login form from flashing for a logged-in user before redirection
    if (isLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center p-4">
                <div>Loading...</div>
            </main>
        );
    }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
