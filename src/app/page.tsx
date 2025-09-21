'use client';
import Link from 'next/link';
import { RegistrationForm } from '@/components/user/registration-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Ticket, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InstagramLogo } from '@/components/icons/instagram-logo';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen w-full p-4">
        <div className="footer-pill mb-6">
            <div>
                <span>Created by Jay Kamble</span>
                <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
                <InstagramLogo className="h-5 w-5" />
                </a>
            </div>
        </div>
      <Card className="w-full max-w-md glass-card text-white responsive-padding">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-blue-400" />
          </div>
          <CardTitle className="text-3xl font-headline">EventPass Registration</CardTitle>
          <CardDescription className="text-gray-300">Register here to get your unique ID for the event.</CardDescription>
        </CardHeader>
        <CardContent>
          <RegistrationForm />
           <Separator className="my-4 bg-white/20" />
           <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Button asChild className="w-full sm:w-auto btn-gradient shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/50">
                <Link href="/get-pass">
                    <Ticket className="mr-2 h-4 w-4"/>
                    Get Pass
                </Link>
            </Button>
             <Button asChild variant="outline" className="w-full sm:w-auto bg-transparent border-blue-400/50 text-blue-300 hover:bg-blue-400/10 hover:text-white transition-all duration-300">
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
