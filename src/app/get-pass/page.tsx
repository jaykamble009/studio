'use client';
import Link from 'next/link';
import { GetPassForm } from '@/components/user/get-pass-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Ticket, Home, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InstagramLogo } from '@/components/icons/instagram-logo';

export default function GetPassPage() {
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
            <Ticket className="w-12 h-12 text-blue-400" />
          </div>
          <CardTitle className="text-3xl font-headline">Get Your Pass</CardTitle>
          <CardDescription className="text-gray-300">Enter your Unique ID to download your event pass.</CardDescription>
        </CardHeader>
        <CardContent>
          <GetPassForm />
        </CardContent>
      </Card>
       <div className="footer-pill mt-6">
          <div>
            <span>Created by Jay Kamble</span>
            <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
              <InstagramLogo className="h-5 w-5" />
            </a>
          </div>
      </div>
    </div>
  );
}
