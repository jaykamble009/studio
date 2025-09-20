'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { getPassAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrPassView } from '../admin/qr-pass-view';
import { AlertCircle, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Admin, AppEvent, User } from '@/lib/definitions';
import { getAdmins } from '@/lib/data';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Searching...' : 'Get My Pass'}
    </Button>
  );
}

export function GetPassForm() {
  const [state, formAction] = useActionState(getPassAction, null);
  const [showPass, setShowPass] = useState(false);
  const [eventAdmin, setEventAdmin] = useState<Admin | null>(null);
  
  useEffect(() => {
    async function fetchAdmin() {
        if(state?.event?.adminId) {
            const admins = await getAdmins();
            const admin = admins.find(a => a.id === state.event?.adminId);
            setEventAdmin(admin || null);
        }
    }
    if (state?.user && state?.event && state.user.status === 'Approved') {
      setShowPass(true);
      fetchAdmin();
    } else {
      setShowPass(false);
    }
  }, [state]);

  if (showPass && state?.user && state?.event) {
    return (
        <div className="space-y-4 pt-4">
            <QrPassView user={state.user} event={state.event} eventAdmin={eventAdmin} />
            <Button variant="outline" onClick={() => {
                setShowPass(false);
                if (state) {
                  state.message = null; 
                  state.user = undefined;
                  state.event = undefined;
                }
            }} className="w-full">
                Back
            </Button>
        </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="identifier">Unique ID</Label>
        <Input id="identifier" name="identifier" placeholder="Enter your Unique ID" required />
        {state?.errors?.identifier && <p className="text-sm text-destructive">{state.errors.identifier}</p>}
      </div>
      
      {state?.message && state.user?.status === 'Pending' && (
         <Alert>
          <Clock className="h-4 w-4" />
          <AlertTitle>Pending Approval</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {state?.message && (state.user?.status === 'Rejected' || !state.user) && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <SubmitButton />
    </form>
  );
}
