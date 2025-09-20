'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { getEvents } from '@/lib/data';
import { AppEvent } from '@/lib/definitions';

function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending || disabled}>
      {pending ? 'Registering...' : 'Register'}
    </Button>
  );
}

export function RegistrationForm() {
  const [state, formAction] = useActionState(registerUserAction, null);
  const [uniqueId, setUniqueId] = useState<string | null>(null);
  const { toast } = useToast();
  const [registrationActive, setRegistrationActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [closedMessage, setClosedMessage] = useState<string | null>(null);


  useEffect(() => {
    async function checkRegistrationStatus() {
      const events = await getEvents();
      const now = new Date();
      
      const activeEvent = events.find(event => {
        if (!event.registrationStartDate || !event.registrationEndDate) return true;
        
        const startDate = new Date(event.registrationStartDate + (event.registrationStartTime ? 'T' + event.registrationStartTime : 'T00:00:00'));
        const endDate = new Date(event.registrationEndDate + (event.registrationEndTime ? 'T' + event.registrationEndTime : 'T23:59:59'));

        return now >= startDate && now <= endDate;
      });

      if (!activeEvent && events.length > 0) {
        setRegistrationActive(false);
        setClosedMessage(`Registration for this event is closed. Please contact the admin at ${events[0].contactInfo}.`);
      } else if (events.length === 0) {
        setRegistrationActive(false);
        setClosedMessage('Registration is currently closed as no events are available.');
      } else {
        setRegistrationActive(true);
      }

      setLoading(false);
    }
    checkRegistrationStatus();
  }, []);

  useEffect(() => {
    if (state?.success && state.uniqueId) {
      setUniqueId(state.uniqueId);
      const timer = setTimeout(() => {
        setUniqueId(null);
      }, 15000); // 15 seconds
      return () => clearTimeout(timer);
    }
  }, [state]);

  const handleCopy = () => {
    if (uniqueId) {
        navigator.clipboard.writeText(uniqueId).then(() => {
            toast({
                title: "Copied!",
                description: "Your Unique ID has been copied to the clipboard.",
            });
        });
    }
  };

  if (uniqueId) {
    return (
        <div className="space-y-4 text-center">
             <Alert className="bg-green-100 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-400 [&>svg]:text-green-700 dark:[&>svg]:text-green-400">
                <PartyPopper className="h-4 w-4" />
                <AlertTitle className="font-bold">Registration Successful!</AlertTitle>
                <AlertDescription>
                    Your Unique ID is:
                    <div className="flex items-center justify-center gap-2 my-2">
                        <p className="font-bold text-2xl tracking-widest">{uniqueId}</p>
                        <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                    Please save this ID. You will need it to get your event pass. This will disappear in 15 seconds.
                </AlertDescription>
             </Alert>
             <Button asChild className="w-full">
                <Link href="/get-pass">
                    Proceed to Get Pass
                </Link>
             </Button>
        </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" name="name" placeholder="John Doe" required />
        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="phoneNumber">Contact Number</Label>
            <Input id="phoneNumber" name="phoneNumber" placeholder="9876543210" required type="tel" maxLength={10} pattern="\d{10}" title="Please enter a 10-digit phone number" onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}/>
            {state?.errors?.phoneNumber && <p className="text-sm text-destructive">{state.errors.phoneNumber}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="standard">Standard (Year)</Label>
            <Input id="standard" name="standard" placeholder="e.g., SYBCA" required />
            {state?.errors?.standard && <p className="text-sm text-destructive">{state.errors.standard}</p>}
        </div>
      </div>
       <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="john.doe@example.com" required />
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      {state?.message && !state?.success &&(
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Registration Failed</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {!loading && !registrationActive && (
         <Alert>
          <Clock className="h-4 w-4" />
          <AlertTitle>Registration Closed</AlertTitle>
          <AlertDescription>
            {closedMessage || 'We are not accepting new registrations at this time.'}
          </AlertDescription>
        </Alert>
      )}
      <SubmitButton disabled={!registrationActive || loading}/>
    </form>
  );
}
