
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Ticket, LogIn, UserPlus, CircleDollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const RegisterDialog = dynamic(() => import('@/components/user/register-dialog').then(mod => mod.RegisterDialog), { 
  loading: () => <div/>,
});
const GetPassDialog = dynamic(() => import('@/components/user/get-pass-dialog').then(mod => mod.GetPassDialog), { 
  loading: () => <div/>,
});

type DialogType = 'register' | 'getPass' | null;

export default function Home() {
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);
  const { toast } = useToast();

  useEffect(() => {
    const toastId = 'creator-toast';
    toast({
      id: toastId,
      description: (
        <a 
          href="https://instagram.com/jay_kamble_009" 
          target="_blank" 
          rel="noopener noreferrer"
          className="w-full h-full flex items-center justify-center text-white font-bold"
        >
          👨‍💻 Developed by Jay Kamble
        </a>
      ),
      className: 'creator-toast',
      duration: 4000,
    });
  }, [toast]);
  
  return (
    <main className="flex flex-col items-center justify-center min-h-screen w-full p-4">

      <Card className="w-full max-w-md glass-card text-white responsive-padding">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-blue-400" />
          </div>
          <CardTitle className="text-3xl font-headline">EventPass</CardTitle>
          <CardDescription className="text-gray-300">Your one-stop solution for event management.</CardDescription>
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
           <Separator className="my-4 bg-white/20" />
            <div className="flex flex-col gap-4">
                <Button asChild variant="outline" className="w-full bg-transparent border-yellow-400/50 text-yellow-300 hover:bg-yellow-400/10 hover:text-white transition-all duration-300">
                    <Link href="/refund">
                      <CircleDollarSign className="mr-2 h-4 w-4" />
                      Request Refund
                    </Link>
                 </Button>
                 <Button asChild variant="outline" className="w-full bg-transparent border-blue-400/50 text-blue-300 hover:bg-blue-400/10 hover:text-white transition-all duration-300">
                    <Link href="/login">
                      <LogIn className="mr-2 h-4 w-4" />
                      Admin Login
                    </Link>
                 </Button>
            </div>
        </CardContent>
      </Card>
    </main>
  );
}
