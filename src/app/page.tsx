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
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="absolute top-4 right-4 space-x-4">
        <Button variant="outline" asChild className="animate-glow">
            <Link href="/get-pass">
                <Ticket className="mr-2 h-4 w-4"/>
                Get Pass
            </Link>
        </Button>
        <Link href="/login" className="text-sm font-medium text-primary hover:underline self-center">
          Admin Login
        </Link>
      </div>
      <Card className="w-full max-w-md glassmorphism-card">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline">EventPass Registration</CardTitle>
          <CardDescription>Register here to get your unique ID for the event.</CardDescription>
        </CardHeader>
        <CardContent>
          <RegistrationForm />
        </CardContent>
      </Card>
      <div
        className={cn(
          "relative mt-4 inline-flex items-center justify-center rounded-lg from-pink-500 to-yellow-500 p-0.5 text-sm font-medium text-muted-foreground",
          "bg-[length:400%_400%] bg-gradient-to-r animate-[background-shine_3s_linear_infinite]"
        )}
      >
        <div className="flex items-center gap-2 rounded-md bg-background px-3 py-1">
          <span>Created by Jay Kamble</span>
          <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
            <InstagramLogo className="h-5 w-5" />
          </a>
        </div>
      </div>
    </div>
  );
}
