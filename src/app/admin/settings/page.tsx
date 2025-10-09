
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
import { Loader2, AlertCircle, CheckCircle, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function UpdateSubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled}>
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
  const [mainAdmin, setMainAdmin] = useState<Admin | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationUid, setVerificationUid] = useState('');
  const [verificationError, setVerificationError] = useState('');
  
  const [updateState, updateFormAction] = useActionState(updateAdminCredentialsAction, null);

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (!adminId) {
      router.push('/login');
      return;
    }
    
    getAdmins().then(allAdmins => {
      const loggedInAdmin = allAdmins.find(a => a.id === adminId);
      if (loggedInAdmin?.role === 'Admin') {
        const foundMainAdmin = allAdmins.find(a => a.role === 'Admin');
        setCurrentAdmin(loggedInAdmin);
        setMainAdmin(foundMainAdmin || null);
        setIsAuthorized(true);
      } else {
        // If not a main admin, redirect away.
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
      setIsVerified(false);
      setVerificationUid('');
    } else if (updateState?.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: updateState.message,
      });
    }
  }, [updateState, toast]);

  const handleVerification = () => {
    setVerificationError('');
    if (!mainAdmin) {
        setVerificationError('Could not find the main admin account to verify against.');
        return;
    };
    
    if (verificationUid === mainAdmin.id) {
        setIsVerified(true);
        toast({
            title: 'Verification Successful',
            description: 'You may now update the credentials.',
        });
    } else {
        setVerificationError('The entered UID is incorrect. Please try again.');
    }
  }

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
      <Card>
        <CardHeader>
          <CardTitle>Change Main Admin Credentials</CardTitle>
          <CardDescription>
            For security, you must first verify the main admin's current ID. Only the main admin can update these credentials.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="verificationUid">Verification UID</Label>
              <div className="flex items-center gap-2">
                <Input 
                    id="verificationUid" 
                    value={verificationUid}
                    onChange={(e) => setVerificationUid(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Enter the 12-digit UID"
                    maxLength={12}
                    className="w-full tracking-widest"
                    disabled={isVerified}
                />
                <Button onClick={handleVerification} disabled={isVerified || verificationUid.length !== 12}>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Verify
                </Button>
              </div>
              {verificationError && <p className="text-sm text-destructive">{verificationError}</p>}
            </div>
            
            {isVerified && (
              <Alert>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertTitle className="font-bold text-green-500">UID Verified</AlertTitle>
                <AlertDescription>
                  You can now proceed to change the credentials below.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <form action={updateFormAction} className="space-y-6 max-w-md mt-6 border-t pt-6">
            <fieldset disabled={!isVerified} className="space-y-6">
              <input type="hidden" name="loggedInAdminId" value={currentAdmin.id} />
               <input type="hidden" name="verificationUid" value={verificationUid} />
              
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
                <Input id="newAdminId" name="newAdminId" required maxLength={12} />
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

              <UpdateSubmitButton disabled={!isVerified} />
            </fieldset>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
