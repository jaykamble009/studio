'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, Clock, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getEvents } from '@/lib/data';
import { AppEvent } from '@/lib/definitions';
import { cn } from '@/lib/utils';


function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className={cn("w-full transition-all duration-300", disabled ? 'btn-disabled' : 'btn-accent hover:scale-105')} disabled={pending || disabled}>
      {pending ? 'Registering...' : 'Register'}
    </Button>
  );
}

export function RegistrationForm({ onBack }: { onBack?: () => void }) {
  const [state, formAction] = useActionState(registerUserAction, null);
  const [uniqueId, setUniqueId] = useState<string | null>(null);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [isFormInvalid, setIsFormInvalid] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
     getEvents().then(eventsData => {
        const availableEvents = eventsData.filter(event => event.registrationStatus === 'Open');
        setEvents(availableEvents);
        if (availableEvents.length > 0) {
            setSelectedEventId(availableEvents[0].id);
        }
    });
  }, []);

  useEffect(() => {
    if (state?.success && state.uniqueId) {
      setUniqueId(state.uniqueId);
    }
  }, [state]);

  const handleCopy = () => {
    if (uniqueId) {
        navigator.clipboard.writeText(uniqueId).then(() => {
            toast({
                title: "Copied!",
                description: "Your Pass ID has been copied to the clipboard.",
            });
        });
    }
  };
  
  useEffect(() => {
    const form = document.getElementById('registration-form') as HTMLFormElement;
    if (form) {
      const inputs = Array.from(form.elements) as HTMLInputElement[];
      const isInvalid = inputs.some(input => input.required && !input.value);
      setIsFormInvalid(isInvalid);
    }
  }, [selectedEventId]);


  if (uniqueId) {
    return (
        <div className="space-y-4 text-center">
             <Alert className="bg-green-500/20 border-green-500 text-white">
                <PartyPopper className="h-4 w-4" />
                <AlertTitle className="font-bold">Registration Successful!</AlertTitle>
                <AlertDescription>
                    Your Pass ID is:
                    <div className="flex items-center justify-center gap-2 my-2">
                        <p className="font-bold text-2xl tracking-widest">{uniqueId}</p>
                        <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8 text-white">
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                    Please save this ID. You will need it to get your event pass.
                </AlertDescription>
             </Alert>
             <Button onClick={onBack} className="w-full">Done</Button>
        </div>
    );
  }

  return (
    <form id="registration-form" action={formAction} className="space-y-3" onChange={() => {
        const form = document.getElementById('registration-form') as HTMLFormElement;
        if(form) {
            const inputs = Array.from(form.elements) as HTMLInputElement[];
            const isInvalid = inputs.some(input => input.required && !input.value);
            setIsFormInvalid(isInvalid);
        }
    }}>
      {onBack && (
        <Button
          variant="ghost"
          onClick={onBack}
          className="absolute top-4 left-4 text-white hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      )}

      {events.length === 0 && (
        <Alert variant="destructive" className="bg-red-500/10 border-2 border-red-500/50 text-white/90 text-center p-4 space-y-2">
          <AlertTitle className="text-xl font-bold uppercase tracking-wider text-shadow-lg">Registration Closed</AlertTitle>
          <AlertDescription className="text-white/80">
            There are no events currently open for registration.
          </AlertDescription>
        </Alert>
      )}

      {events.length > 0 && (
        <>
            {events.length > 1 ? (
                <div className="space-y-1">
                <Label htmlFor="eventId">Event</Label>
                <Select name="eventId" value={selectedEventId} onValueChange={setSelectedEventId} required>
                    <SelectTrigger id="eventId" className="form-field">
                    <SelectValue placeholder="Select an event" />
                    </SelectTrigger>
                    <SelectContent>
                    {events.map(event => (
                        <SelectItem key={event.id} value={event.id}>
                        {event.name}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                </div>
            ) : (
                selectedEventId && <input type="hidden" name="eventId" value={selectedEventId} />
            )}

            <div className="space-y-1">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" required className="form-field"/>
                {state?.errors?.name && <p className="text-xs text-destructive">{state.errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <Label htmlFor="standard">Class</Label>
                    <Input id="standard" name="standard" required className="form-field"/>
                    {state?.errors?.standard && <p className="text-xs text-destructive">{state.errors.standard}</p>}
                </div>
                 <div className="space-y-1">
                    <Label htmlFor="department">Department</Label>
                    <Input id="department" name="department" required className="form-field"/>
                    {state?.errors?.department && <p className="text-xs text-destructive">{state.errors.department}</p>}
                </div>
            </div>
            
            <div className="space-y-1">
                    <Label htmlFor="phoneNumber">Contact Number</Label>
                    <Input id="phoneNumber" name="phoneNumber" type="tel" maxLength={10} required className="form-field"/>
                    {state?.errors?.phoneNumber && <p className="text-sm text-destructive">{state.errors.phoneNumber}</p>}
                </div>

            <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required className="form-field"/>
                {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
            </div>
            
            {state?.message && !state.success && (
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Registration Failed</AlertTitle>
                <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}

            <SubmitButton disabled={isFormInvalid} />
        </>
      )}
    </form>
  );
}
