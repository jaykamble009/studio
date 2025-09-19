'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { getPassAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrPassView } from '../admin/qr-pass-view';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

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
  
  useEffect(() => {
    if (state?.user && state?.event) {
      setShowPass(true);
    } else {
      setShowPass(false);
    }
  }, [state]);

  if (showPass && state?.user && state?.event) {
    return (
        <div className="space-y-4 pt-4">
            <QrPassView user={state.user} event={state.event} />
            <Button variant="outline" onClick={() => setShowPass(false)} className="w-full">
                Back
            </Button>
        </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="identifier">Contact Number or Email</Label>
        <Input id="identifier" name="identifier" placeholder="e.g., 1234567890 or your@email.com" required />
        {state?.errors?.identifier && <p className="text-sm text-destructive">{state.errors.identifier}</p>}
      </div>
      {state?.message && (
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
