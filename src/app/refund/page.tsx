
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleDollarSign, Home, LogIn, PartyPopper, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect, useActionState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useFormStatus } from 'react-dom';
import { requestRefundAction, checkRefundStatusAction } from '@/lib/actions';
import { getEvents } from '@/lib/data';
import { AppEvent, RefundRequest } from '@/lib/definitions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full btn-gradient" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit Request'}
    </Button>
  );
}

function CheckStatusButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      <Search className="mr-2 h-4 w-4" />
      {pending ? 'Checking...' : 'Check Status'}
    </Button>
  )
}

function getStatusVariant(status: RefundRequest['status']) {
    switch (status) {
      case 'Pending': return 'secondary';
      case 'Approved': return 'default';
      case 'Rejected': return 'destructive';
      default: return 'outline';
    }
}

export default function RefundPage() {
  const [requestState, requestFormAction, isRequestPending] = useActionState(requestRefundAction, null);
  const [checkState, checkFormAction, isCheckPending] = useActionState(checkRefundStatusAction, null);

  const [events, setEvents] = useState<AppEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string | undefined>();
  const [paymentDate, setPaymentDate] = useState<Date | undefined>();
  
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
      <Card className="w-full max-w-lg glass-card text-white">
        <CardHeader className="text-center">
           <div className="flex justify-center mb-4">
            <CircleDollarSign className="w-12 h-12 text-yellow-400" />
          </div>
          <CardTitle className="text-3xl font-headline">Refund Request</CardTitle>
          <CardDescription className="text-gray-300">
            Submit a new request or check the status of an existing one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="new-request" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="new-request">New Request</TabsTrigger>
              <TabsTrigger value="check-status">Check Status</TabsTrigger>
            </TabsList>
            <TabsContent value="new-request">
              {requestState?.success ? (
                <div className="space-y-4 text-center pt-4">
                    <Alert className="bg-green-500/20 border-green-500 text-white">
                        <PartyPopper className="h-4 w-4" />
                        <AlertTitle className="font-bold">Request Submitted!</AlertTitle>
                        <AlertDescription>
                            {requestState.message}
                        </AlertDescription>
                    </Alert>
                    <Button onClick={() => window.location.reload()} className="w-full btn-gradient">
                        Submit Another Request
                    </Button>
                </div>
              ) : (
                <form action={requestFormAction} className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <Label htmlFor="fullName">Full Name</Label>
                          <Input id="fullName" name="fullName" required className="form-field" placeholder="Enter your full name" />
                          {requestState?.errors?.fullName && <p className="text-xs text-destructive">{requestState.errors.fullName[0]}</p>}
                      </div>
                       <div className="space-y-2">
                          <Label htmlFor="emailOrPhone">Registered Email / Mobile</Label>
                          <Input id="emailOrPhone" name="emailOrPhone" required className="form-field" placeholder="your@email.com or 10-digit mobile" />
                          {requestState?.errors?.emailOrPhone && <p className="text-xs text-destructive">{requestState.errors.emailOrPhone[0]}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="eventId">Event Name</Label>
                      <Select name="eventId" value={selectedEvent} onValueChange={setSelectedEvent} required>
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
                      {requestState?.errors?.eventId && <p className="text-xs text-destructive">{requestState.errors.eventId[0]}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label>Payment Method</Label>
                      <RadioGroup name="paymentMethod" className="flex items-center gap-4 text-sm" required>
                          <div className="flex items-center space-x-2"><RadioGroupItem value="GPay" id="gpay" className="text-blue-400 border-blue-400/50" /><Label htmlFor="gpay">GPay</Label></div>
                          <div className="flex items-center space-x-2"><RadioGroupItem value="PhonePe" id="phonepe" className="text-purple-400 border-purple-400/50" /><Label htmlFor="phonepe">PhonePe</Label></div>
                          <div className="flex items-center space-x-2"><RadioGroupItem value="Paytm" id="paytm" className="text-sky-400 border-sky-400/50" /><Label htmlFor="paytm">Paytm</Label></div>
                      </RadioGroup>
                      {requestState?.errors?.paymentMethod && <p className="text-xs text-destructive">{requestState.errors.paymentMethod[0]}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <Label htmlFor="transactionId">Transaction ID / Reference No</Label>
                          <Input id="transactionId" name="transactionId" required className="form-field" placeholder="12-digit payment ID" />
                          {requestState?.errors?.transactionId && <p className="text-xs text-destructive">{requestState.errors.transactionId[0]}</p>}
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="upiIdOrAccount">Your UPI ID or Account No</Label>
                          <Input id="upiIdOrAccount" name="upiIdOrAccount" required className="form-field" placeholder="yourname@upi or account no." />
                          {requestState?.errors?.upiIdOrAccount && <p className="text-xs text-destructive">{requestState.errors.upiIdOrAccount[0]}</p>}
                      </div>
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Payment Date</Label>
                            <input type="hidden" name="paymentDate" value={paymentDate ? format(paymentDate, "yyyy-MM-dd") : ''} />
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal form-field", !paymentDate && "text-white/60")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {paymentDate ? format(paymentDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={paymentDate} onSelect={setPaymentDate} initialFocus /></PopoverContent>
                            </Popover>
                             {requestState?.errors?.paymentDate && <p className="text-xs text-destructive">{requestState.errors.paymentDate[0]}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amountPaid">Amount Paid (₹)</Label>
                            <Input id="amountPaid" name="amountPaid" type="number" required className="form-field" placeholder="e.g. 100" />
                            {requestState?.errors?.amountPaid && <p className="text-xs text-destructive">{requestState.errors.amountPaid[0]}</p>}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="reason">Reason for Refund</Label>
                        <Textarea id="reason" name="reason" required className="form-field" placeholder="Please provide a brief reason for your request." />
                        {requestState?.errors?.reason && <p className="text-xs text-destructive">{requestState.errors.reason[0]}</p>}
                    </div>

                    <div className="text-xs text-white/60 bg-black/20 p-3 rounded-lg">
                      <p>⚠️ **Note:**</p>
                      <ul className="list-disc list-inside pl-2">
                        <li>Refund will be sent to the same UPI ID or bank account from which payment was made.</li>
                        <li>Please ensure the details entered are correct.</li>
                        <li>Once verified by admin, refund will be processed within 24 to 48 working hours.</li>
                      </ul>
                    </div>

                    {requestState && !requestState.success && requestState.message && (
                        <Alert variant="destructive">{requestState.message}</Alert>
                    )}

                    <SubmitButton />
                </form>
              )}
            </TabsContent>
            <TabsContent value="check-status">
              <form action={checkFormAction} className="space-y-4 pt-4">
                <div className="space-y-2">
                    <Label htmlFor="checkPassId">Unique Pass ID</Label>
                    <Input id="checkPassId" name="passId" required className="form-field" placeholder="e.g., F12345" />
                    {checkState?.errors?.passId && <p className="text-xs text-destructive">{checkState.errors.passId[0]}</p>}
                </div>

                <CheckStatusButton />

                {checkState?.message && (
                  <Alert variant={checkState.requests ? 'default' : 'destructive'} className="mt-4">
                    <AlertTitle>{checkState.requests ? 'Results' : 'Error'}</AlertTitle>
                    <AlertDescription>
                      {checkState.message}
                    </AlertDescription>
                  </Alert>
                )}

                {checkState?.requests && checkState.requests.length > 0 && (
                  <div className="space-y-2 pt-4">
                    <h3 className="font-semibold">Your Refund Requests:</h3>
                    {checkState.requests.map(req => (
                      <div key={req.id} className="border rounded-md p-3 text-sm bg-background/20">
                          <div className="flex justify-between items-start">
                              <div>
                                  <p className="font-semibold">{req.eventName}</p>
                                  <p className="text-xs text-white/70">Requested on: {new Date(req.requestedAt).toLocaleDateString()}</p>
                              </div>
                              <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                          </div>
                          {req.rejectionReason && <p className="text-xs mt-2 text-destructive border-l-2 border-destructive pl-2">Reason: {req.rejectionReason}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
