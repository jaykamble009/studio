'use client';
import { LoginForm } from '@/components/auth/login-form';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginPage() {
    const router = useRouter();

    useEffect(() => {
        // On component mount, check if an admin is already logged in
        const adminId = localStorage.getItem('adminId');
        if (adminId) {
            router.replace('/admin');
        }
    }, [router]);


  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
