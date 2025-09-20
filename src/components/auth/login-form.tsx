'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { loginAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrCode } from 'lucide-react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Signing In...' : 'Sign In'}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (state?.success && state.adminId) {
      localStorage.setItem('adminId', state.adminId);
      router.push('/admin');
    } else if (state?.message) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: state.message,
      })
    }
  }, [state, toast, router]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
            <QrCode className="w-12 h-12 text-primary"/>
        </div>
        <CardTitle className="text-2xl font-headline">EventPass</CardTitle>
        <CardDescription>Admin Panel Login</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="adminId">Admin ID</Label>
            <Input id="adminId" name="adminId" placeholder="admin" required />
            {state?.errors?.adminId && <p className="text-sm text-destructive">{state.errors.adminId}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="password" required />
            {state?.errors?.password && <p className="text-sm text-destructive">{state.errors.password}</p>}
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
