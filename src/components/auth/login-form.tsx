'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { loginAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrCode, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { cn } from '@/lib/utils';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Signing In...
        </>
      ) : (
        'Sign In'
      )}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, null);
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<string | undefined>();
  
  const selectedAdminId = selectedRole === 'Admin' ? 'Admin' : selectedRole === 'EventsManager' ? 'EventsManager' : undefined;

  useEffect(() => {
    if (state?.success && state.adminId) {
      localStorage.setItem('adminId', state.adminId);
      router.replace('/admin');
    }
  }, [state, router]);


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
            <Label htmlFor="role">Select Role</Label>
            <Select name="role" onValueChange={setSelectedRole} value={selectedRole}>
              <SelectTrigger id="role" className={cn(state?.errors?.role && "border-destructive")}>
                <SelectValue placeholder="Select a role to login" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="EventsManager">Events Manager</SelectItem>
              </SelectContent>
            </Select>
            {state?.errors?.role && <p className="text-sm text-destructive">{state.errors.role}</p>}
          </div>

          {selectedAdminId && <input type="hidden" name="adminId" value={selectedAdminId} />}
          
          <div className="space-y-2">
            <Label htmlFor="adminId-display" className="text-muted-foreground">Admin ID</Label>
            <Input id="adminId-display" value={selectedAdminId || ''} disabled className={cn("bg-muted/50", state?.errors?.adminId && "border-destructive")} />
             {state?.errors?.adminId && <p className="text-sm text-destructive">{state.errors.adminId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="password" required className={cn(state?.message && !state?.success && "border-destructive")} />
            {state?.errors?.password && <p className="text-sm text-destructive">{state.errors.password}</p>}
          </div>

           {state?.message && !state.success && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Login Failed</AlertTitle>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
