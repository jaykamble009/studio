import Link from 'next/link';
import { GetPassForm } from '@/components/user/get-pass-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode } from 'lucide-react';

export default function GetPassPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="absolute top-4 right-4">
        <Link href="/login" className="text-sm font-medium text-primary hover:underline">
          Admin Login
        </Link>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline">EventPass</CardTitle>
          <CardDescription>Enter your Unique ID to get your event pass.</CardDescription>
        </CardHeader>
        <CardContent>
          <GetPassForm />
        </CardContent>
      </Card>
       <p className="mt-4 text-sm text-muted-foreground">Created by Jay Kamble</p>
    </div>
  );
}
