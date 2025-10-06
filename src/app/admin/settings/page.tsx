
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
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function SubmitButton() {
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
  const [state, formAction] = useActionState(updateAdminCredentialsAction, null);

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
    if (state?.success) {
      toast({
        title: 'Success',
        description: state.message,
      });
      // Optionally, force re-login
      // router.push('/login');
    } else if (state?.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.message,
      });
    }
  }, [state, toast, router]);

  if (!isAuthorized || !currentAdmin) {
    return null;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Admin Settings</h2>
          <p className="text-muted-foreground">Manage main administrator credentials.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Change Admin ID and Password</CardTitle>
          <CardDescription>
            For security, you must enter the main admin's current ID to verify. Only the main admin can update these credentials.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6 max-w-md">
            <input type="hidden" name="loggedInAdminId" value={currentAdmin.id} />
            <div className="space-y-2">
              <Label htmlFor="verificationUid">Verification UID</Label>
              <Input id="verificationUid" name="verificationUid" required placeholder="Enter the main admin's current ID to verify" />
              {state?.errors?.verificationUid && <p className="text-sm text-destructive">{state.errors.verificationUid[0]}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="currentAdminId">Current Admin ID</Label>
              <Input id="currentAdminId" name="currentAdminId" defaultValue={currentAdmin.id} required />
              {state?.errors?.currentAdminId && <p className="text-sm text-destructive">{state.errors.currentAdminId[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" name="currentPassword" type="password" required />
              {state?.errors?.currentPassword && <p className="text-sm text-destructive">{state.errors.currentPassword[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="newAdminId">New Admin ID</Label>
              <Input id="newAdminId" name="newAdminId" required />
              {state?.errors?.newAdminId && <p className="text-sm text-destructive">{state.errors.newAdminId[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" name="newPassword" type="password" required />
               {state?.errors?.newPassword && <p className="text-sm text-destructive">{state.errors.newPassword[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
              <Input id="confirmNewPassword" name="confirmNewPassword" type="password" required />
               {state?.errors?.confirmNewPassword && <p className="text-sm text-destructive">{state.errors.confirmNewPassword[0]}</p>}
            </div>

             {state?.message && (
                <Alert variant={state.success ? "default" : "destructive"}>
                  {state.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  <AlertTitle>{state.success ? 'Success' : 'Update Failed'}</AlertTitle>
                  <AlertDescription>{state.message}</AlertDescription>
                </Alert>
             )}

            <SubmitButton />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
