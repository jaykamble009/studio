
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, LogIn, ArrowLeft, Fingerprint, KeyRound, ShieldCheck, Mail, Phone, Calendar as CalendarIcon, User } from 'lucide-react';
import { getAdmins } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';

const STEPS = [
    { id: 1, title: "UID Verification" },
    { id: 2, title: "Date of Birth Verification" },
    { id: 3, title: "PIN Code Verification" },
    { id: 4, title: "Authenticator Code" },
    { id: 5, title: "Biometric or Backup Code" },
    { id: 6, title: "Final Confirmation" },
];


export default function EmergencyLoginPage() {
  const router = useRouter();
  const [isVerified, setIsVerified] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    // This page should only be accessible after a successful emergency login
    const emergencyAdminId = sessionStorage.getItem('emergencyAdminId');
    if (emergencyAdminId) {
       getAdmins().then(admins => {
         const admin = admins.find(a => a.id === emergencyAdminId && a.role === 'EmergencyAdmin');
         if (admin) {
           setIsVerified(true);
         } else {
            router.replace('/login');
         }
       })
    } else {
      router.replace('/login');
    }
  }, [router]);

  const handleProceed = () => {
    // In a real app, you would submit `formData` to the backend here for full verification.
    console.log("Final verification data:", formData);

    const emergencyAdminId = sessionStorage.getItem('emergencyAdminId');
    if (emergencyAdminId) {
      localStorage.setItem('adminId', emergencyAdminId);
      sessionStorage.setItem('emergencyLockdownActive', 'true'); // Trigger lockdown
      sessionStorage.removeItem('emergencyAdminId'); // Clean up session storage
      router.replace('/admin');
    }
  };
  
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
       // Final step logic: submit all data
       handleProceed();
    }
  };
  
  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }
  
  if (!isVerified) {
    return null; // Or a loading spinner
  }
  
  const progress = (currentStep / STEPS.length) * 100;

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-destructive/90">
      <Card className="w-full max-w-md bg-background/90 text-foreground border-yellow-400 border-2 shadow-2xl shadow-black/50 animate-glow-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <ShieldAlert className="w-12 h-12 text-yellow-400 animate-glow-text" />
          </div>
          <CardTitle className="text-2xl font-headline text-destructive">Emergency Access Verification</CardTitle>
          <CardDescription className="text-muted-foreground">
            Complete the steps to securely access the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="w-full h-2 mb-6" />
          
          <form onSubmit={handleNextStep}>
            <div className="space-y-4">
            
              {currentStep === 1 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[0].title}</h3>
                    <p className="text-sm text-center text-muted-foreground">Verify the Main Admin's identity.</p>
                    <Label htmlFor="mainAdminUid">Main Admin's Current UID</Label>
                    <Input id="mainAdminUid" name="mainAdminUid" onChange={handleFormChange} placeholder="e.g. 438408513357" required autoFocus />
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[1].title}</h3>
                    <p className="text-sm text-center text-muted-foreground">Verify your personal information.</p>
                    <Label htmlFor="dob">Your Date of Birth</Label>
                    <Input id="dob" name="dob" onChange={handleFormChange} placeholder="DD-MM-YYYY" required />
                </div>
              )}
              
              {currentStep === 3 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[2].title}</h3>
                     <p className="text-sm text-center text-muted-foreground">Enter your secure Personal Identification Number.</p>
                    <Label htmlFor="pin">Enter your 6-digit security PIN</Label>
                    <Input id="pin" name="pin" onChange={handleFormChange} type="password" maxLength={6} placeholder="******" required />
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[3].title}</h3>
                     <p className="text-sm text-center text-muted-foreground">Use your two-factor authentication method.</p>
                    <Label htmlFor="authenticator">Authenticator Code</Label>
                    <Input id="authenticator" name="authenticator" onChange={handleFormChange} placeholder="Enter your 2FA code" required />
                    <p className="text-xs text-center text-muted-foreground pt-2">Or use your hardware security key.</p>
                </div>
              )}
              
               {currentStep === 5 && (
                 <div className="space-y-4 text-center animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[4].title}</h3>
                    <p className="text-sm text-center text-muted-foreground">Provide final verification through biometrics or a backup code.</p>
                     <Button type="button" variant="outline" className="w-full h-16">
                        <Fingerprint className="mr-2 h-6 w-6" /> Scan Biometrics
                     </Button>
                     <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or</span></div>
                     </div>
                      <div className="space-y-2 text-left">
                        <Label htmlFor="backupCode">Emergency Backup Code</Label>
                        <Input id="backupCode" name="backupCode" onChange={handleFormChange} placeholder="Enter single-use backup code" />
                      </div>
                 </div>
              )}

               {currentStep === 6 && (
                 <div className="space-y-4 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[5].title}</h3>
                    <p className="text-sm text-center text-muted-foreground">Confirm your intent to activate emergency access.</p>
                     <div className="space-y-2">
                        <Label htmlFor="reason">Reason for Emergency Access (Required)</Label>
                        <Input id="reason" name="reason" onChange={handleFormChange} placeholder="Briefly explain the situation" required />
                      </div>
                     <div className="space-y-2">
                        <Label htmlFor="confirmation">Type <strong className="text-destructive">CONFIRM-EMERGENCY</strong> to proceed</Label>
                        <Input id="confirmation" name="confirmation" onChange={handleFormChange} placeholder="CONFIRM-EMERGENCY" required pattern="CONFIRM-EMERGENCY" />
                      </div>
                 </div>
              )}


              <div className="flex justify-between items-center pt-4">
                <Button type="button" variant="ghost" onClick={handlePrevStep} disabled={currentStep === 1}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                 <Button type="submit" variant="destructive">
                   {currentStep === STEPS.length ? 'Grant Access' : 'Next Step'}
                 </Button>
              </div>
            </div>
             <p className="text-xs text-center text-muted-foreground pt-6">
                Your verification details are being collected. The final step will grant access.
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
