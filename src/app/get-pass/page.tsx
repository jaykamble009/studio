'use client';
import Link from 'next/link';
import { GetPassForm } from '@/components/user/get-pass-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InstagramLogo } from '@/components/icons/instagram-logo';
import { cn } from '@/lib/utils';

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
        <Link href="/login" className="text-sm font-medium text-primary hover:underline">
          Admin Login
        </Link>
      </div>
      <Card className="w-full max-w-md glass-card text-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-blue-400" />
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
