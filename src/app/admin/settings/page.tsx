

'use client';
import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { getAdmins } from '@/lib/data';
import { updateAdminCredentialsAction } from '@/lib/actions';
import { Admin } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

function UpdateSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Updating...
        </>
      ) : (
        'Update Credentials'
      )}
    </Button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentAdmin, setCurrentAdmin] = useState<Admin | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLockdown, setIsLockdown] = useState(false);
  
  const [updateState, updateFormAction] = useActionState(updateAdminCredentialsAction, null);

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (!adminId) {
      router.push('/login');
      return;
    }
    
    getAdmins().then(allAdmins => {
      const admin = allAdmins.find(a => a.id === adminId);
      if (admin?.role === 'Admin') {
        setCurrentAdmin(admin);
        setIsAuthorized(true);
      } else {
        router.push('/admin');
      }
    });
  }, [router]);

  useEffect(() => {
    if (updateState?.success) {
      toast({
        title: 'Success',
        description: updateState.message,
      });
    } else if (updateState?.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: updateState.message,
      });
    }
  }, [updateState, toast]);

  useEffect(() => {
    const checkLockdown = () => {
      const lockdownStatus = localStorage.getItem('systemLockdownActive') === 'true';
      setIsLockdown(lockdownStatus);
    };
    checkLockdown();
    const interval = setInterval(checkLockdown, 1000); // Check frequently
    return () => clearInterval(interval);
  }, []);

  const handleLockdownToggle = () => {
    const newStatus = !isLockdown;
    localStorage.setItem('systemLockdownActive', String(newStatus));
    setIsLockdown(newStatus);
    toast({
      variant: newStatus ? 'destructive' : 'default',
      title: newStatus ? 'System Lockdown Activated' : 'System Lockdown Deactivated',
      description: newStatus ? 'All standard functions are now disabled.' : 'All system functions have been restored.',
    });
  };

  if (!isAuthorized || !currentAdmin) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Admin Settings</h2>
          <p className="text-muted-foreground">Manage administrator credentials and system settings.</p>
        </div>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Change Main Admin Credentials</CardTitle>
            <CardDescription>
              For security, you must enter the main admin's current ID to verify. Only the main admin can update these credentials.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateFormAction} className="space-y-6 max-w-md">
              <input type="hidden" name="loggedInAdminId" value={currentAdmin.id} />
              <div className="space-y-2">
                <Label htmlFor="verificationUid">Verification UID</Label>
                <Input id="verificationUid" name="verificationUid" required placeholder="Enter the main admin's current ID to verify" />
                {updateState?.errors?.verificationUid && <p className="text-sm text-destructive">{updateState.errors.verificationUid[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentAdminId">Current Admin ID</Label>
                <Input id="currentAdminId" name="currentAdminId" defaultValue={currentAdmin.id} required />
                {updateState?.errors?.currentAdminId && <p className="text-sm text-destructive">{updateState.errors.currentAdminId[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input id="currentPassword" name="currentPassword" type="password" required />
                {updateState?.errors?.currentPassword && <p className="text-sm text-destructive">{updateState.errors.currentPassword[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="newAdminId">New Admin ID</Label>
                <Input id="newAdminId" name="newAdminId" required />
                {updateState?.errors?.newAdminId && <p className="text-sm text-destructive">{updateState.errors.newAdminId[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input id="newPassword" name="newPassword" type="password" required />
                {updateState?.errors?.newPassword && <p className="text-sm text-destructive">{updateState.errors.newPassword[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                <Input id="confirmNewPassword" name="confirmNewPassword" type="password" required />
                {updateState?.errors?.confirmNewPassword && <p className="text-sm text-destructive">{updateState.errors.confirmNewPassword[0]}</p>}
              </div>

              {updateState?.message && (
                  <Alert variant={updateState.success ? "default" : "destructive"}>
                    {updateState.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    <AlertTitle>{updateState.success ? 'Success' : 'Update Failed'}</AlertTitle>
                    <AlertDescription>{updateState.message}</AlertDescription>
                  </Alert>
              )}

              <UpdateSubmitButton />
            </form>
          </CardContent>
        </Card>

        <Separator />
        
        <Card className="border-destructive md:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <ShieldAlert /> Emergency System
            </CardTitle>
            <CardDescription>Manually activate a system-wide security lockdown.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex flex-col sm:flex-row items-center justify-between rounded-lg border p-4 space-y-2 sm:space-y-0">
                <div className="space-y-0.5">
                    <h3 className="text-base font-bold">Security Lockdown</h3>
                    <p className="text-sm text-muted-foreground">
                        Current Status: <span className={isLockdown ? 'font-semibold text-destructive animate-glow-text' : 'font-semibold text-green-500'}>
                            {isLockdown ? 'ACTIVE' : 'System Normal'}
                        </span>
                    </p>
                </div>
                 <Button onClick={handleLockdownToggle} variant={isLockdown ? 'outline' : 'destructive'} className={isLockdown ? '' : 'animate-glow'}>
                    {isLockdown ? 'Deactivate Lockdown' : 'Activate System Lockdown'}
                </Button>
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Activating the lockdown will immediately disable all standard admin functions for all users until manually deactivated. This action should only be taken in a critical security event.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
