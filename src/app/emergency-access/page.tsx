

'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Admin } from '@/lib/definitions';
import { getAdmins } from '@/lib/data';
import { ShieldAlert, Mail, Phone, PowerOff, List, AlertTriangle, FileText, Bell, Lock, Unlock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LockdownCountdown } from '@/components/admin/lockdown-countdown';

export default function EmergencyAccessPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const { toast } = useToast();
  const [lockdownExpiresAt, setLockdownExpiresAt] = useState<number | null>(null);

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (!adminId) {
      router.push('/login');
      return;
    }
    getAdmins().then(admins => {
      const currentAdmin = admins.find(a => a.id === adminId && a.role === 'EmergencyAdmin');
      if (!currentAdmin) {
        toast({
          variant: 'destructive',
          title: 'Unauthorized',
          description: 'You do not have emergency access permissions.',
        });
        localStorage.removeItem('adminId');
        router.push('/login');
      } else {
        setAdmin(currentAdmin);
        sessionStorage.setItem('emergencyLockdownActive', 'true');
      }
    });
  }, [router, toast]);

   useEffect(() => {
    const checkLockdown = () => {
        const storedTimestamp = localStorage.getItem('lockdownExpiresAt');
        if (storedTimestamp && new Date().getTime() < parseInt(storedTimestamp, 10)) {
            setLockdownExpiresAt(parseInt(storedTimestamp, 10));
        } else if (storedTimestamp) {
            // Cleanup expired timestamp
            localStorage.removeItem('lockdownExpiresAt');
            setLockdownExpiresAt(null);
        }
    };
    checkLockdown();
    const interval = setInterval(checkLockdown, 1000); // Check every second for countdown
    return () => clearInterval(interval);
  }, []);
  
  if (!admin) {
    return <div className="flex items-center justify-center min-h-screen">Loading Emergency Panel...</div>;
  }
  
  const handleActivateLockdown = () => {
    const twentyFourHours = 24 * 60 * 60 * 1000;
    const expiresAt = new Date().getTime() + twentyFourHours;
    localStorage.setItem('lockdownExpiresAt', String(expiresAt));
    setLockdownExpiresAt(expiresAt);
    toast({
        title: '🚨 System Lockdown Activated',
        description: 'All standard admin functions are disabled for 24 hours.',
        variant: 'destructive',
    });
  };

  const handleDeactivateLockdown = () => {
      localStorage.removeItem('lockdownExpiresAt');
      setLockdownExpiresAt(null);
      toast({
        title: '✅ System Lockdown Deactivated',
        description: 'Standard admin functions have been restored.',
        className: 'bg-green-500/20 border-green-500 text-white',
      });
  };


  const QuickActionButton = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick?: () => void }) => (
    <Button variant="outline" className="w-full justify-start text-left" onClick={onClick}>
      {icon}
      <span>{label}</span>
    </Button>
  );
  
  const DisabledModule = ({ name }: { name: string }) => (
    <li className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
      <PowerOff className="h-5 w-5 text-destructive" />
      <span className="font-medium">{name}</span>
    </li>
  );

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-destructive/5">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline text-destructive flex items-center gap-2">
            <ShieldAlert className="h-8 w-8" />
            Emergency Access Panel
          </h2>
          <p className="text-muted-foreground">
            System is in lockdown mode. All standard admin functions are disabled.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Lockdown Card */}
        <Card className="border-destructive animate-glow-border">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <Lock /> Security Lockdown
                </CardTitle>
                <CardDescription>Activate or deactivate system-wide lockdown.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {lockdownExpiresAt ? (
                    <div className="text-center">
                        <p className="font-bold text-destructive">LOCKDOWN ACTIVE</p>
                        <LockdownCountdown expiryTimestamp={lockdownExpiresAt} />
                        <Button variant="secondary" onClick={handleDeactivateLockdown} className="w-full mt-4">
                           <Unlock className="mr-2 h-4 w-4" /> Deactivate Lockdown
                        </Button>
                    </div>
                ) : (
                    <Button variant="destructive" onClick={handleActivateLockdown} className="w-full">
                       <Lock className="mr-2 h-4 w-4" /> Activate 24-Hour Security Lockdown
                    </Button>
                )}
            </CardContent>
        </Card>

        {/* Contact Card */}
        <Card className="border-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-500">
              <Phone /> Emergency Contact
            </CardTitle>
            <CardDescription>Your contact information for this session.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
             <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <a href="mailto:jk365242@gmail.com" className="font-mono text-sm">jk365242@gmail.com</a>
             </div>
             <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <a href="tel:9561274934" className="font-mono text-sm">9561274934</a>
             </div>
          </CardContent>
        </Card>
        
        {/* Quick Actions Card */}
        <Card className="border-yellow-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-500">
                <AlertTriangle /> Quick Actions
            </CardTitle>
            <CardDescription>Perform critical emergency functions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
              <QuickActionButton icon={<Bell className="text-yellow-500" />} label="Send Mass Alert" />
              <QuickActionButton icon={<List className="text-yellow-500" />} label="Enable/Disable Modules" />
              <QuickActionButton icon={<FileText className="text-yellow-500" />} label="View Critical Logs" />
          </CardContent>
        </Card>

         {/* Disabled Modules Card */}
        <Card className="border-red-500 md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <PowerOff /> Disabled Modules
            </CardTitle>
            <CardDescription>The following systems are currently offline for non-emergency admins.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <DisabledModule name="Main Admin Controls" />
                <DisabledModule name="Events Admin Panel" />
                <DisabledModule name="User Registration" />
                <DisabledModule name="Get Pass Functionality" />
                <DisabledModule name="Refund System" />
                <DisabledModule name="Standard Settings" />
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
