
'use client';
import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { getAdmins } from '@/lib/data';
import { updateAdminCredentialsAction, loginAction } from '@/lib/actions';
import { Admin } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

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

function EmergencyTriggerButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Verifying...
        </>
      ) : (
        'Trigger Emergency Access'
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
  const [emergencyState, emergencyFormAction] = useActionState(loginAction, null);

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
    if (emergencyState?.success && emergencyState.redirect) {
      sessionStorage.setItem('emergencyAdminId', emergencyState.adminId);
      router.push(emergencyState.redirect);
    } else if (emergencyState?.message) {
      toast({
        variant: 'destructive',
        title: 'Emergency Access Failed',
        description: emergencyState.message,
      });
    }
  }, [emergencyState, router, toast]);

  if (!isAuthorized || !currentAdmin) {
    return null;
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

        <Card className="border-destructive">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-destructive" />
              <CardTitle className="text-destructive">Emergency Access Trigger</CardTitle>
            </div>
            <CardDescription>
              Initiate an emergency session. This will log out the Main Admin and begin the emergency verification flow. This action will be audited.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={emergencyFormAction} className="space-y-6 max-w-md">
                <input type="hidden" name="role" value="EmergencyAdmin" />
                 <div className="space-y-2">
                    <Label htmlFor="emergencyAdminId">Emergency Admin ID</Label>
                    <Input id="emergencyAdminId" name="adminId" required placeholder="Enter Emergency Admin ID" />
                     {emergencyState?.errors?.adminId && <p className="text-sm text-destructive">{emergencyState.errors.adminId[0]}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="emergencyPassword">Emergency Password/Token</Label>
                    <Input id="emergencyPassword" name="password" type="password" required />
                     {emergencyState?.errors?.password && <p className="text-sm text-destructive">{emergencyState.errors.password[0]}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Trigger (Required)</Label>
                    <Textarea id="reason" name="reason" placeholder="e.g., Main admin locked out, critical system failure." required />
                </div>
                {emergencyState?.message && !emergencyState?.success && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Verification Failed</AlertTitle>
                    <AlertDescription>{emergencyState.message}</AlertDescription>
                  </Alert>
                )}
                <EmergencyTriggerButton />
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
