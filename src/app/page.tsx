
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Ticket, LogIn, UserPlus, CircleDollarSign, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { RegisterDialog } from '@/components/user/register-dialog';
import { GetPassDialog } from '@/components/user/get-pass-dialog';

type DialogType = 'register' | 'getPass' | null;

export default function Home() {
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);
  
  return (
    <main className="flex flex-col items-center justify-center min-h-screen w-full p-4">

      <Card className="w-full max-w-md glass-card text-foreground responsive-padding">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline">EventPass</CardTitle>
          <CardDescription className="text-muted-foreground">Your one-stop solution for event management.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex flex-col gap-4">
              <RegisterDialog open={activeDialog === 'register'} onOpenChange={(isOpen) => setActiveDialog(isOpen ? 'register' : null)}>
                <Button onClick={() => setActiveDialog('register')} className="w-full btn-accent shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-green-500/50">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Register for Event
                </Button>
              </RegisterDialog>
               <GetPassDialog open={activeDialog === 'getPass'} onOpenChange={(isOpen) => setActiveDialog(isOpen ? 'getPass' : null)}>
                <Button onClick={() => setActiveDialog('getPass')} className="w-full btn-gradient shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/50">
                    <Ticket className="mr-2 h-4 w-4"/>
                    Get Your Pass
                </Button>
              </GetPassDialog>
            </div>
           <Separator className="my-4 bg-border/50" />
            <div className="flex flex-col gap-4">
                <Button asChild variant="outline" className="w-full bg-transparent border-yellow-400/50 text-yellow-500 dark:text-yellow-300 hover:bg-yellow-400/10 hover:text-yellow-400 dark:hover:text-white transition-all duration-300">
                    <Link href="/refund">
                      <CircleDollarSign className="mr-2 h-4 w-4" />
                      Request Refund
                    </Link>
                 </Button>
                 <Button asChild variant="outline" className="w-full bg-transparent border-primary/50 text-primary dark:text-blue-300 hover:bg-primary/10 hover:text-primary dark:hover:text-white transition-all duration-300">
                    <Link href="/login">
                      <LogIn className="mr-2 h-4 w-4" />
                      Admin Login
                    </Link>
                 </Button>
            </div>
            <Separator className="my-6 bg-border/50" />
            <div className="text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                💡 <span className="font-bold">Want to host your own event?</span><br />
                We’d love to help you set it up. Reach out to us!
              </p>
              <Button asChild variant="secondary" className="w-full sm:w-auto">
                 <a href="https://instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
                  <Phone className="mr-2 h-4 w-4" />
                  Contact Us
                 </a>
              </Button>
            </div>
        </CardContent>
      </Card>
    </main>
  );
}

    