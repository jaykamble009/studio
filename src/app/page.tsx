
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Ticket, LogIn, UserPlus, CircleDollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const RegisterDialog = dynamic(() => import('@/components/user/register-dialog').then(mod => mod.RegisterDialog), { ssr: false });
const GetPassDialog = dynamic(() => import('@/components/user/get-pass-dialog').then(mod => mod.GetPassDialog), { ssr: false });
const CreatorCreditDialog = dynamic(() => import('@/components/user/creator-credit-dialog').then(mod => mod.CreatorCreditDialog), { ssr: false });


export default function Home() {
  const [showCredit, setShowCredit] = useState(false);
  const [nextAction, setNextAction] = useState<'register' | 'getPass' | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isGetPassOpen, setIsGetPassOpen] = useState(false);


  const handleCreditFinished = () => {
    setShowCredit(false);
    if (nextAction === 'register') {
      setIsRegisterOpen(true);
    } else if (nextAction === 'getPass') {
      setIsGetPassOpen(true);
    }
    setNextAction(null);
  };

  const handleRegisterClick = () => {
    setNextAction('register');
    setShowCredit(true);
  };

  const handleGetPassClick = () => {
    setNextAction('getPass');
    setShowCredit(true);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen w-full p-4">
       {showCredit && <CreatorCreditDialog onFinished={handleCreditFinished} />}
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
              <RegisterDialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
                <Button onClick={handleRegisterClick} className="w-full btn-accent shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-green-500/50">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Register for Event
                </Button>
              </RegisterDialog>
               <GetPassDialog open={isGetPassOpen} onOpenChange={setIsGetPassOpen}>
                <Button onClick={handleGetPassClick} className="w-full btn-gradient shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/50">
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
