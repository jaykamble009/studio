
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, Clock, CreditCard, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { useToast } from '@/hooks/use-toast';
import QRCode from 'qrcode.react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getEvents } from '@/lib/data';
import { AppEvent } from '@/lib/definitions';
import { format, parse, parseISO } from 'date-fns';


function SubmitButton({ disabled, eventType, eventFee }: { disabled?: boolean, eventType?: 'Free' | 'Paid', eventFee?: number }) {
  const { pending } = useFormStatus();
  
  let buttonText = 'Register';
  if (eventType === 'Paid' && eventFee) {
    buttonText = `Proceed to Pay`;
  }
   if (pending && eventType === 'Paid') {
    buttonText = 'Finalizing Registration...';
   } else if (pending) {
    buttonText = 'Processing...';
   }


  return (
    <Button type="submit" className="w-full btn-accent hover:scale-105" disabled={pending || disabled}>
      {buttonText}
    </Button>
  );
}

export function RegistrationForm() {
  const [state, formAction] = useActionState(registerUserAction, null);
  const [uniqueId, setUniqueId] = useState<string | null>(null);
  const [allAvailableEvents, setAllAvailableEvents] = useState<AppEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [isRegistrationClosed, setIsRegistrationClosed] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
     getEvents().then(eventsData => {
        // We fetch all events, not just open ones, to allow switching.
        setAllAvailableEvents(eventsData);
        // Find the first open event to select by default.
        const firstOpenEvent = eventsData.find(event => event.registrationStatus === 'Open');
        if (firstOpenEvent) {
            setSelectedEventId(firstOpenEvent.id);
        } else if (eventsData.length > 0) {
            // If no events are open, select the first one in the list.
            setSelectedEventId(eventsData[0].id);
        }
        setIsLoadingEvents(false);
    }).catch(() => setIsLoadingEvents(false));
  }, []);

  const selectedEvent = allAvailableEvents.find(e => e.id === selectedEventId);

  useEffect(() => {
    if (!selectedEvent) {
        setIsRegistrationClosed(allAvailableEvents.length > 0);
        return;
    };
    
    // An event is closed if its status is 'Closed'
    if (selectedEvent.registrationStatus === 'Closed') {
        setIsRegistrationClosed(true);
        return;
    }

    // Or if the deadline has passed
    const checkRegistrationStatus = () => {
      if (selectedEvent.registrationEndDate && selectedEvent.registrationEndTime) {
        const dateTimeString = `${selectedEvent.registrationEndDate} ${selectedEvent.registrationEndTime}`;
        const formatString = "yyyy-MM-dd h:mm a"; 
        
        try {
          const deadline = parse(dateTimeString, formatString, new Date());
          if (new Date() > deadline) {
            setIsRegistrationClosed(true);
          } else {
            setIsRegistrationClosed(false);
          }
        } catch (e) {
          console.error("Error parsing registration deadline:", e);
          setIsRegistrationClosed(false);
        }
      } else {
         setIsRegistrationClosed(false);
      }
    };

    checkRegistrationStatus();
    const interval = setInterval(checkRegistrationStatus, 1000); 

    return () => clearInterval(interval);
  }, [selectedEvent, allAvailableEvents]);


  useEffect(() => {
    if (state?.success && state.uniqueId) {
      setUniqueId(state.uniqueId);
    }
  }, [state]);


  const handleCopy = (textToCopy: string, type: string) => {
    navigator.clipboard.writeText(textToCopy).then(() => {
        toast({
            title: "Copied!",
            description: `The ${type} has been copied to the clipboard.`,
        });
    });
  };


  let upiUri = '';
  if (state?.paymentRequired && state.event?.upiId && state.event?.eventFee) {
      const payeeName = state.event.payeeName || 'EventPass';
      upiUri = `upi://pay?pa=${state.event.upiId}&pn=${encodeURIComponent(payeeName)}&am=${state.event.eventFee}&cu=INR`;
  }


  if (uniqueId) {
    return (
        <div className="space-y-4 text-center">
             <Alert className="bg-green-500/20 border-green-500 text-foreground">
                <PartyPopper className="h-4 w-4" />
                <AlertTitle className="font-bold">Registration Successful!</AlertTitle>
                <AlertDescription>
                    Your Pass ID is:
                    <div className="flex items-center justify-center gap-2 my-2">
                        <p className="font-bold text-2xl tracking-widest">{uniqueId}</p>
                        <Button variant="ghost" size="icon" onClick={() => handleCopy(uniqueId, 'Pass ID')} className="h-8 w-8">
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                     Your registration is now pending admin approval. You will be notified once it's approved.
                </AlertDescription>
             </Alert>
             <Button onClick={() => window.location.reload()} className="w-full">Register Another</Button>
        </div>
    );
  }

  if (state?.paymentRequired && state.event) {
     return (
        <form key={`${selectedEventId}-payment`} action={formAction} className="space-y-4">
             {/* Pass original form data through hidden inputs */}
            <input type="hidden" name="name" value={state.user?.name} />
            <input type="hidden" name="phoneNumber" value={state.user?.phoneNumber} />
            <input type="hidden" name="standard" value={state.user?.standard} />
            <input type="hidden" name="department" value={state.user?.department} />
            <input type="hidden" name="email" value={state.user?.email} />
            <input type="hidden" name="eventId" value={state.event?.id} />
             <input type="hidden" name="paymentStep" value="true" />
             
             <div className="space-y-4 text-center">
                <Alert className="bg-blue-500/20 border-blue-500 text-foreground text-left">
                    <CreditCard className="h-4 w-4" />
                    <AlertTitle className="font-bold">Event Registration – Paid Pass</AlertTitle>
                    <AlertDescription>
                        To complete your registration, please make the payment using the details below and submit your transaction ID.
                    </AlertDescription>
                </Alert>

                <div className="text-center text-foreground/90 bg-muted/50 rounded-lg p-4 space-y-4">
                    <p className="text-lg font-bold">{state.event?.name}</p>
                    
                    <div className="bg-white p-2 sm:p-3 inline-block rounded-lg shadow-md border max-w-[200px] aspect-square">
                      {upiUri && <QRCode value={upiUri} size={256} style={{ height: "auto", maxWidth: "100%", width: "100%" }} level="M" />}
                    </div>

                    <div className='space-y-2'>
                        <div>
                            <span className="text-sm">Scan QR or pay to UPI ID:</span>
                            <div className="flex items-center justify-center gap-2">
                               <p className="text-base font-mono p-1 rounded-md bg-background inline-block">{state.event?.upiId}</p>
                               <Button type="button" variant="ghost" size="icon" onClick={() => handleCopy(state.event?.upiId || '', 'UPI ID')} className="h-7 w-7">
                                  <Copy className="h-4 w-4"/>
                               </Button>
                            </div>
                        </div>
                         <div>
                            <span className="text-sm">Amount:</span>
                             <div className="flex items-center justify-center gap-2">
                                <p className="text-2xl font-bold">₹{state.event?.eventFee}</p>
                                 <Button type="button" variant="ghost" size="icon" onClick={() => handleCopy(String(state.event?.eventFee || ''), 'Amount')} className="h-7 w-7">
                                  <Copy className="h-4 w-4"/>
                               </Button>
                            </div>
                        </div>
                    </div>
                </div>

                 <div className="space-y-2 text-left">
                    <Label htmlFor="transactionId">Transaction ID / UTR Number (12 digits)</Label>
                    <Input id="transactionId" name="transactionId" required className="form-field" placeholder="Enter UPI Transaction ID"/>
                    {state?.errors?.transactionId && <p className="text-xs text-destructive">{state.errors.transactionId[0]}</p>}
                </div>
                 <div className="space-y-2 text-left">
                    <Label htmlFor="screenshot">Upload Payment Screenshot (Optional)</Label>
                    <Input id="screenshot" name="screenshot" type="file" className="form-field file:text-foreground/80" accept="image/*"/>
                     <p className="text-xs text-muted-foreground">This can help with faster verification.</p>
                </div>
                
                 <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-md">
                   Note: Your registration will be marked as "Pending" until the admin verifies your payment. Once verified, you will receive a confirmation.
                </div>
                
                 <SubmitButton eventType="Paid" eventFee={state.event?.eventFee} />
                 <Button variant="link" onClick={() => window.location.reload()} className="text-muted-foreground">Cancel</Button>
             </div>
        </form>
     )
  }

  return (
    <form key={selectedEventId} action={formAction} className="space-y-3">
      {isLoadingEvents ? (
          <div className="flex justify-center items-center h-48"><p>Loading events...</p></div>
      ) : allAvailableEvents.length === 0 ? (
        <Alert variant="destructive" className="bg-red-500/10 border-2 border-red-500/50 text-center p-4 space-y-2">
          <AlertTitle className="text-xl font-bold uppercase tracking-wider text-shadow-lg">Registration Closed</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            Sorry, there are no events currently open for registration. Please check back later.
          </AlertDescription>
        </Alert>
      ) : (
        <>
            <div className="space-y-1">
            <Label htmlFor="eventId">Event</Label>
            <Select name="eventId" value={selectedEventId} onValueChange={setSelectedEventId} required>
                <SelectTrigger id="eventId" className="form-field">
                <SelectValue placeholder="Select an event" />
                </SelectTrigger>
                <SelectContent>
                {allAvailableEvents.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                    {event.name} {event.registrationStatus === 'Closed' ? '(Closed)' : ''}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
            </div>
        
            <fieldset disabled={isRegistrationClosed} className="space-y-3 transition-opacity duration-300 ease-in-out disabled:opacity-50">
                
                {selectedEvent && (
                    <div className="text-center text-foreground/90 bg-muted/50 rounded-lg p-3 space-y-2">
                        {isRegistrationClosed ? (
                           <p className="text-lg font-bold text-gray-400 dark:text-gray-500">Closed Event</p>
                        ) : selectedEvent.eventType === 'Paid' && selectedEvent.eventFee ? (
                            <div>
                                <span className="text-sm">Event Fee:</span>
                                <p className="text-2xl font-bold">₹{selectedEvent.eventFee}</p>
                            </div>
                        ) : (
                            <p className="text-lg font-bold">Free Event</p>
                        )}
                        {selectedEvent.registrationEndDate && (
                            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                                <Clock className="h-3 w-3" />
                                <span>
                                    Registration {isRegistrationClosed ? 'closed' : 'closes'} on {format(parse(selectedEvent.registrationEndDate, 'yyyy-MM-dd', new Date()), 'MMM d, yyyy')}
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
            </fieldset>
            
            {state?.message && !state.success && !state.paymentRequired && (
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Registration Failed</AlertTitle>
                <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}
            
            <div className="pt-2">
              {isRegistrationClosed ? (
                <div className='text-center space-y-2'>
                    <Alert variant="warning" className="text-center">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="font-bold">Registration for this event has closed.</AlertTitle>
                    </Alert>
                    <p className="text-xs text-muted-foreground">You can still register for an active event.</p>
                </div>
              ) : (
                <SubmitButton 
                  eventType={selectedEvent?.eventType} 
                  eventFee={selectedEvent?.eventFee}
                  disabled={!selectedEvent}
                />
              )}
            </div>
        </>
      )}
    </form>
  );
}
