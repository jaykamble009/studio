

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
import { Loader2, AlertCircle, CheckCircle, ShieldAlert, Settings, Users, Calendar, CircleDollarSign, Ticket } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { ModuleToggleCard } from '@/components/admin/module-toggle-card';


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
        // If a non-admin user tries to access settings, redirect them.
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
        
         <Card className="border-blue-500 md:col-span-3">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-500">
                <Settings /> Module Controls
                </CardTitle>
                <CardDescription>Manually enable or disable specific system modules for all other administrators.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <ModuleToggleCard moduleName="EventsAdmin" label="Events Admin" icon={<Calendar />} />
                <ModuleToggleCard moduleName="UserRegistration" label="User Registration" icon={<Users />} />
                <ModuleToggleCard moduleName="GetPass" label="Get Pass" icon={<Ticket />} />
                <ModuleToggleCard moduleName="RefundSystem" label="Refund System" icon={<CircleDollarSign />} />
            </CardContent>
        </Card>

      </div>
    </div>
  );
}
