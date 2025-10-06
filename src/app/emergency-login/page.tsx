
'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ShieldAlert } from 'lucide-react';

export default function EmergencyLoginPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real implementation, this would trigger a secure, multi-layered
    // verification flow (OTP, 2FA, Biometrics) before granting access.
    alert("Emergency login triggered. In a real app, this would start the 5-layer security verification.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-destructive/90">
      <Card className="w-full max-w-md bg-background/90 text-foreground border-yellow-400 border-2 shadow-2xl shadow-black/50 animate-glow-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <ShieldAlert className="w-12 h-12 text-yellow-400 animate-glow-text" />
          </div>
          <CardTitle className="text-2xl font-headline text-destructive">Emergency Access</CardTitle>
          <CardDescription className="text-muted-foreground">
            For authorized administrators only. All actions are logged.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="emergencyId">Emergency Admin ID</Label>
              <Input id="emergencyId" name="emergencyId" required placeholder="NOOPK0636B" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emergencyToken">Emergency Admin Password / Token</Label>
              <Input id="emergencyToken" name="emergencyToken" type="password" required placeholder="438408513357" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Trigger (Optional)</Label>
              <Textarea id="reason" name="reason" placeholder="e.g., Main admin account locked out." />
            </div>
            <Button type="submit" variant="destructive" className="w-full">
              Open Emergency Login Page
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
