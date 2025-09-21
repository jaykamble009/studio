'use client';
import Link from 'next/link';
import { RegistrationForm } from '@/components/user/registration-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InstagramLogo } from '@/components/icons/instagram-logo';
import { cn } from '@/lib/utils';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-transparent p-4">
      <div className="absolute top-4 right-4 flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4">
        <Button asChild className="btn-gradient shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/50">
            <Link href="/get-pass">
                <Ticket className="mr-2 h-4 w-4"/>
                Get Pass
            </Link>
        </Button>
        <Link href="/login" className="text-sm font-medium text-blue-400 hover:underline self-end sm:self-center">
          Admin Login
        </Link>
      </div>
      <Card className="w-full max-w-md glass-card text-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-blue-400" />
          </div>
          <CardTitle className="text-3xl font-headline">EventPass Registration</CardTitle>
          <CardDescription className="text-gray-300">Register here to get your unique ID for the event.</CardDescription>
        </CardHeader>
        <CardContent>
          <RegistrationForm />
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
