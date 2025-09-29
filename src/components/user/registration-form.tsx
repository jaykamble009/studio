'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, ArrowLeft, Clock, CreditCard, Upload } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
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
import { format, parseISO } from 'date-fns';


function SubmitButton({ disabled, eventType, eventFee }: { disabled?: boolean, eventType?: 'Free' | 'Paid', eventFee?: number }) {
  const { pending } = useFormStatus();
  
  let buttonText = 'Register';
  if (eventType === 'Paid' && eventFee) {
    buttonText = `Proceed to Pay`;
  }
   if (pending && eventType === 'Paid') {
    buttonText = 'Finalizing Registration...';
  }

  return (
    <Button type="submit" className={cn("w-full transition-all duration-300", disabled ? 'btn-disabled' : 'btn-accent hover:scale-105')} disabled={pending || disabled}>
      {pending && !eventType ? 'Processing...' : buttonText}
    </Button>
  );
}

export function RegistrationForm({ onBack }: { onBack?: () => void }) {
  const [state, formAction] = useActionState(registerUserAction, null);
  const [uniqueId, setUniqueId] = useState<string | null>(null);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [isFormInvalid, setIsFormInvalid] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);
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
  
  const validateForm = () => {
    const form = formRef.current;
    if (form) {
      const inputs = Array.from(form.elements) as (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[];
      const isInvalid = inputs.some(input => input.required && !input.value);
      setIsFormInvalid(isInvalid);
    }
  };

  useEffect(() => {
    validateForm();
  }, [selectedEventId]); // Re-validate when event changes

  const selectedEvent = events.find(e => e.id === selectedEventId);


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
                     Your registration is now pending admin approval. You will be notified once it's approved.
                </AlertDescription>
             </Alert>
             <Button onClick={onBack} className="w-full">Done</Button>
        </div>
    );
  }

  if (state?.paymentRequired) {
     return (
        <form ref={formRef} action={formAction} className="space-y-4">
             {/* Pass original form data through hidden inputs */}
            <input type="hidden" name="name" value={state.user?.name} />
            <input type="hidden" name="phoneNumber" value={state.user?.phoneNumber} />
            <input type="hidden" name="standard" value={state.user?.standard} />
            <input type="hidden" name="department" value={state.user?.department} />
            <input type="hidden" name="email" value={state.user?.email} />
            <input type="hidden" name="eventId" value={state.event?.id} />
             <input type="hidden" name="paymentStep" value="true" />
             
             <div className="space-y-4 text-center">
                 <Alert className="bg-blue-500/20 border-blue-500 text-white text-left">
                     <CreditCard className="h-4 w-4" />
                     <AlertTitle className="font-bold">Event Registration – Paid Pass</AlertTitle>
                     <AlertDescription>
                        To complete your registration, please make the payment using the details below and submit your transaction ID.
                     </AlertDescription>
                 </Alert>
                 <div className="text-center text-white/90 bg-white/10 rounded-lg p-4 space-y-3">
                     <p className="text-lg font-bold">{state.event?.name}</p>
                      <div>
                         <span className="text-sm">Event Fee:</span>
                         <p className="text-3xl font-bold">₹{state.event?.eventFee}</p>
                     </div>
                     <div>
                         <span className="text-sm">Pay to UPI ID:</span>
                         <p className="text-xl font-mono p-1 rounded-md bg-black/20 inline-block">{state.event?.upiId}</p>
                         <p className="text-xs text-white/60 mt-1">Or scan the QR code provided by the event organizer.</p>
                     </div>
                 </div>

                 <div className="space-y-2 text-left">
                    <Label htmlFor="transactionId">Transaction ID / UTR Number</Label>
                    <Input id="transactionId" name="transactionId" required className="form-field" placeholder="Enter UPI Transaction ID"/>
                    {state?.errors?.transactionId && <p className="text-xs text-destructive">{state.errors.transactionId[0]}</p>}
                </div>
                 <div className="space-y-2 text-left">
                    <Label htmlFor="screenshot">Upload Payment Screenshot (Optional)</Label>
                    <Input id="screenshot" name="screenshot" type="file" className="form-field file:text-white/80"/>
                     <p className="text-xs text-white/60">This can help with faster verification.</p>
                </div>
                
                 <div className="text-xs text-white/70 bg-black/20 p-2 rounded-md">
                   Note: Your registration will be marked as "Pending" until the admin verifies your payment. Once verified, you will receive a confirmation.
                </div>
                
                 <SubmitButton eventType="Paid" eventFee={1} />
                 <Button variant="link" onClick={onBack} className="text-white/70">Cancel</Button>
             </div>
        </form>
     )
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-3" onChange={validateForm}>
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

      {events.length === 0 ? (
        <Alert variant="destructive" className="bg-red-500/10 border-2 border-red-500/50 text-white/90 text-center p-4 space-y-2">
          <AlertTitle className="text-xl font-bold uppercase tracking-wider text-shadow-lg">Registration Closed</AlertTitle>
          <AlertDescription className="text-white/80">
            There are no events currently open for registration.
          </AlertDescription>
        </Alert>
      ) : (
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
            
            {selectedEvent && (
                <div className="text-center text-white/90 bg-white/10 rounded-lg p-3 space-y-2">
                    {selectedEvent.eventType === 'Paid' && selectedEvent.eventFee ? (
                        <div>
                            <span className="text-sm">Event Fee:</span>
                            <p className="text-2xl font-bold">₹{selectedEvent.eventFee}</p>
                        </div>
                    ) : (
                         <p className="text-lg font-bold">Free Event</p>
                    )}
                    {selectedEvent.registrationEndDate && (
                        <div className="text-xs text-white/70 flex items-center justify-center gap-1.5">
                            <Clock className="h-3 w-3" />
                            <span>
                                Registration closes on {format(parseISO(selectedEvent.registrationEndDate), 'MMM d, yyyy')}
                                {selectedEvent.registrationEndTime ? ` at ${selectedEvent.registrationEndTime}` : ''}
                            </span>
                        </div>
                    )}
                </div>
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
                    {state?.errors?.phoneNumber && <p className="text-sm text-destructive">{state.errors.phoneNumber[0]}</p>}
                </div>

            <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required className="form-field"/>
                {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
            </div>
            
            {state?.message && !state.success && !state.paymentRequired && (
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Registration Failed</AlertTitle>
                <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}

            <SubmitButton 
              disabled={isFormInvalid} 
              eventType={selectedEvent?.eventType} 
              eventFee={selectedEvent?.eventFee}
            />
        </>
      )}
    </form>
  );
}
