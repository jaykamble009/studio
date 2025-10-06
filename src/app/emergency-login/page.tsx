
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, LogIn } from 'lucide-react';
import { getAdmins } from '@/lib/data';

export default function EmergencyLoginPage() {
  const router = useRouter();
  const [isVerified, setIsVerified] = useState(false);
  
  useEffect(() => {
    // This page should only be accessible after a successful emergency login
    const emergencyAdminId = sessionStorage.getItem('emergencyAdminId');
    if (emergencyAdminId) {
       getAdmins().then(admins => {
         const admin = admins.find(a => a.id === emergencyAdminId && a.role === 'EmergencyAdmin');
         if (admin) {
           setIsVerified(true);
         } else {
            router.replace('/login');
         }
       })
    } else {
      router.replace('/login');
    }
  }, [router]);

  const handleProceed = () => {
    const emergencyAdminId = sessionStorage.getItem('emergencyAdminId');
    if (emergencyAdminId) {
      localStorage.setItem('adminId', emergencyAdminId);
      sessionStorage.setItem('emergencyLockdownActive', 'true'); // Trigger lockdown
      sessionStorage.removeItem('emergencyAdminId'); // Clean up session storage
      router.replace('/admin');
    }
  };
  
  if (!isVerified) {
    return null; // Or a loading spinner
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-destructive/90">
      <Card className="w-full max-w-md bg-background/90 text-foreground border-yellow-400 border-2 shadow-2xl shadow-black/50 animate-glow-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <ShieldAlert className="w-12 h-12 text-yellow-400 animate-glow-text" />
          </div>
          <CardTitle className="text-2xl font-headline text-destructive">Emergency Access Verified</CardTitle>
          <CardDescription className="text-muted-foreground">
            Your identity has been confirmed. You may now proceed to the admin dashboard. All actions will be logged.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
             <Button onClick={handleProceed} variant="destructive" className="w-full">
               <LogIn className="mr-2 h-4 w-4" />
                Proceed to Dashboard
             </Button>
              <p className="text-xs text-center text-muted-foreground">
                This is a simplified emergency flow. In a real-world scenario, this page would involve multi-layered authentication (OTP, 2FA, Biometrics) before granting access.
              </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
