
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Admin } from '@/lib/definitions';
import { getAdmins } from '@/lib/data';
import { ShieldAlert, Mail, Phone, PowerOff, List, AlertTriangle, FileText, Bell } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EmergencyAccessPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const { toast } = useToast();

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
  
  if (!admin) {
    return <div className="flex items-center justify-center min-h-screen">Loading Emergency Panel...</div>;
  }

  const QuickActionButton = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick?: () => void }) => (
    <Button variant="destructive" className="w-full justify-start" onClick={onClick}>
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

        {/* Disabled Modules Card */}
        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <PowerOff /> Disabled Modules
            </CardTitle>
            <CardDescription>The following systems are currently offline.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
                <DisabledModule name="Event Admin Panel" />
                <DisabledModule name="User Registration" />
                <DisabledModule name="Get Pass Functionality" />
                <DisabledModule name="Refund System" />
            </ul>
          </CardContent>
        </Card>
        
        {/* Quick Actions Card */}
        <Card className="border-yellow-500 lg:col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-500">
                <AlertTriangle /> Quick Actions
            </CardTitle>
            <CardDescription>Perform critical emergency functions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
              <QuickActionButton icon={<Bell />} label="Send Mass Alert" />
              <QuickActionButton icon={<List />} label="Enable/Disable Modules" />
              <QuickActionButton icon={<FileText />} label="View Critical Logs" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
