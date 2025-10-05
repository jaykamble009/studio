
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleDollarSign, Home, LogIn, Upload, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function RefundPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // This is where you would normally handle form submission to the backend.
    // For now, we'll just show the success message.
    setSubmitted(true);
  };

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
            Fill out the form below to request a refund.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {submitted ? (
            <div className="space-y-4 text-center">
                <Alert className="bg-green-500/20 border-green-500 text-white">
                    <PartyPopper className="h-4 w-4" />
                    <AlertTitle className="font-bold">Request Submitted!</AlertTitle>
                    <AlertDescription>
                        Your refund request has been sent successfully. The event admin will review it shortly.
                    </AlertDescription>
                </Alert>
                <Button onClick={() => setSubmitted(false)} className="w-full btn-gradient">
                    Submit Another Request
                </Button>
            </div>
          ) : (
             <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="passId">Unique Pass ID</Label>
                    <Input id="passId" name="passId" required className="form-field" placeholder="e.g., F12345" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="eventName">Event Name</Label>
                    <Input id="eventName" name="eventName" required className="form-field" placeholder="e.g., Tech Fest 2025" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="transactionId">UTR / Transaction ID</Label>
                    <Input id="transactionId" name="transactionId" required className="form-field" placeholder="Enter the 12-digit payment ID" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Refund</Label>
                    <Textarea id="reason" name="reason" required className="form-field" placeholder="Please provide a brief reason for your request." />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="screenshot">Payment Screenshot</Label>
                    <Input id="screenshot" name="screenshot" type="file" className="form-field file:text-white/80" accept="image/png, image/jpeg, application/pdf" />
                </div>
                <Button type="submit" className="w-full btn-gradient">Submit Request</Button>
            </form>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
