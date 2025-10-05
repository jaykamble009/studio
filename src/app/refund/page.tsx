
'use client';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleDollarSign, Home, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RefundPage() {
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
            This feature is coming soon.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p>The refund request system is currently under construction. Please check back later.</p>
        </CardContent>
      </Card>
    </div>
  );
}
