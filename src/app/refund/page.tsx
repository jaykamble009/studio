
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleDollarSign, Home, LogIn, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect, useActionState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useFormStatus } from 'react-dom';
import { requestRefundAction } from '@/lib/actions';
import { getEvents } from '@/lib/data';
import { AppEvent } from '@/lib/definitions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full btn-gradient" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit Request'}
    </Button>
  );
}


export default function RefundPage() {
  const [state, formAction, isPending] = useActionState(requestRefundAction, null);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string | undefined>();
  
  useEffect(() => {
    getEvents().then(data => {
      const paidEvents = data.filter(e => e.eventType === 'Paid');
      setEvents(paidEvents);
      if (paidEvents.length > 0) {
        setSelectedEvent(paidEvents[0].id);
      }
    });
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-transparent p-4">
       <div className="absolute top-4 left-4">
        <Button variant="outline" asChild>
           <Link href="/">
             <Home className="mr-2 h-4 w-4" />
              Home
           </Link>
        </Button>
      </div>
      <div className="absolute top-4 right-4">
         <Button asChild variant="outline" className="w-auto bg-transparent border-blue-400/50 text-blue-300 hover:bg-blue-400/10 hover:text-white transition-all duration-300">
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              Admin Login
            </Link>
          </Button>
      </div>
      <Card className="w-full max-w-md glass-card text-white">
        <CardHeader className="text-center">
           <div className="flex justify-center mb-4">
            <CircleDollarSign className="w-12 h-12 text-yellow-400" />
          </div>
          <CardTitle className="text-3xl font-headline">Refund Request</CardTitle>
          <CardDescription className="text-gray-300">
            Fill out the form below to request a refund for a paid event.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {state?.success ? (
            <div className="space-y-4 text-center">
                <Alert className="bg-green-500/20 border-green-500 text-white">
                    <PartyPopper className="h-4 w-4" />
                    <AlertTitle className="font-bold">Request Submitted!</AlertTitle>
                    <AlertDescription>
                        {state.message}
                    </AlertDescription>
                </Alert>
                <Button onClick={() => window.location.reload()} className="w-full btn-gradient">
                    Submit Another Request
                </Button>
            </div>
          ) : (
             <form action={formAction} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="eventId">Event Name</Label>
                  <Select name="eventId" value={selectedEvent} onValueChange={setSelectedEvent}>
                    <SelectTrigger className="form-field">
                      <SelectValue placeholder="Select a paid event" />
                    </SelectTrigger>
                    <SelectContent>
                      {events.map(event => (
                        <SelectItem key={event.id} value={event.id}>
                          {event.name}
                        </SelectItem>
                      ))}
                       {events.length === 0 && <SelectItem value="no-events" disabled>No paid events available</SelectItem>}
                    </SelectContent>
                  </Select>
                  {state?.errors?.eventId && <p className="text-xs text-destructive">{state.errors.eventId[0]}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="passId">Unique Pass ID</Label>
                    <Input id="passId" name="passId" required className="form-field" placeholder="e.g., F12345" />
                    {state?.errors?.passId && <p className="text-xs text-destructive">{state.errors.passId[0]}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="transactionId">UTR / Transaction ID</Label>
                    <Input id="transactionId" name="transactionId" required className="form-field" placeholder="Enter the 12-digit payment ID" />
                    {state?.errors?.transactionId && <p className="text-xs text-destructive">{state.errors.transactionId[0]}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Refund</Label>
                    <Textarea id="reason" name="reason" required className="form-field" placeholder="Please provide a brief reason for your request." />
                    {state?.errors?.reason && <p className="text-xs text-destructive">{state.errors.reason[0]}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="screenshot">Payment Screenshot (Optional)</Label>
                    <Input id="screenshot" name="screenshot" type="file" className="form-field file:text-white/80" accept="image/png, image/jpeg, application/pdf" />
                </div>
                
                 {state && !state.success && state.message && (
                    <Alert variant="destructive">{state.message}</Alert>
                 )}

                <SubmitButton />
            </form>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
