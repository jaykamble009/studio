

'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, ArrowLeft, KeyRound, HelpCircle, Mail, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import { getAdmins } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { completeEmergencyAdminSetupAction } from '@/lib/actions';
import { useActionState } from 'react';

const STEPS = [
    { id: 1, title: "Initial Confirmation" },
    { id: 2, title: "Set Security PIN" },
    { id: 3, title: "Set Security Question" },
    { id: 4, title: "Verify Contact Info" },
    { id: 5, title: "Finalize Setup" },
];

export default function EmergencyLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSetupFlow = searchParams.get('setup') === 'true';

  const [isVerified, setIsVerified] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
      confirmationText: '',
      pin: '',
      securityQuestion: '',
      securityAnswer: '',
      email: 'jk365242@gmail.com', // Updated contact info
      phone: '9561274934', // Updated contact info
  });
  const [error, setError] = useState('');
  const [adminId, setAdminId] = useState('');
  
  const [actionState, formAction] = useActionState(completeEmergencyAdminSetupAction, null);

  useEffect(() => {
    const emergencyAdminId = sessionStorage.getItem('emergencyAdminId');
    if (emergencyAdminId) {
       getAdmins().then(admins => {
         const admin = admins.find(a => a.id === emergencyAdminId && a.role === 'EmergencyAdmin');
         if (admin) {
           setIsVerified(true);
           setAdminId(admin.id);
           if (!isSetupFlow) {
               localStorage.setItem('adminId', emergencyAdminId);
               sessionStorage.setItem('emergencyLockdownActive', 'true');
               sessionStorage.removeItem('emergencyAdminId');
               router.replace('/emergency-access');
           } else if(admin.hasCompletedSetup) {
               localStorage.setItem('adminId', emergencyAdminId);
               sessionStorage.setItem('emergencyLockdownActive', 'true');
               sessionStorage.removeItem('emergencyAdminId');
               router.replace('/emergency-access');
           }
         } else {
            router.replace('/login');
         }
       })
    } else {
      router.replace('/login');
    }
  }, [router, isSetupFlow]);

   useEffect(() => {
    if (actionState?.success) {
      localStorage.setItem('adminId', adminId);
      sessionStorage.setItem('emergencyLockdownActive', 'true');
      sessionStorage.removeItem('emergencyAdminId');
      router.replace('/emergency-access');
    } else if (actionState?.message) {
      setError(actionState.message);
    }
  }, [actionState, router, adminId]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (currentStep < STEPS.length) {
      handleNextStep();
    } else {
      formAction(new FormData(e.currentTarget));
    }
  }

  const handleNextStep = () => {
    setError('');
    let validStep = true;
    switch (currentStep) {
        case 1:
            if (formData.confirmationText !== 'CONFIRM-EMERGENCY') {
                setError('Invalid confirmation text. Please type "CONFIRM-EMERGENCY".');
                validStep = false;
            }
            break;
        case 2:
            if (!/^\d{6}$/.test(formData.pin)) {
                setError('PIN must be exactly 6 digits.');
                validStep = false;
            }
            break;
        case 3:
            if (formData.securityQuestion.length < 5 || formData.securityAnswer.length < 3) {
                setError('Security question and answer must be filled out.');
                validStep = false;
            }
            break;
        case 4:
            break;
    }
    
    if (validStep && currentStep < STEPS.length) {
        setCurrentStep(currentStep + 1);
    }
  };
  
  const handlePrevStep = () => {
    setError('');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }
  
  if (!isVerified || !isSetupFlow) {
    return null; 
  }
  
  const progress = (currentStep / STEPS.length) * 100;

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-destructive/90">
      <Card className="w-full max-w-md bg-background/90 text-foreground border-yellow-400 border-2 shadow-2xl shadow-black/50 animate-glow-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <ShieldAlert className="w-12 h-12 text-yellow-400 animate-glow-text" />
          </div>
          <CardTitle className="text-2xl font-headline text-destructive">Emergency Admin Setup</CardTitle>
          <CardDescription className="text-muted-foreground">
            This is a one-time setup to secure your emergency access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="w-full h-2 mb-6" />
          
          <form onSubmit={handleSubmit}>
             <input type="hidden" name="adminId" value={adminId} />
             <input type="hidden" name="pin" value={formData.pin} />
             <input type="hidden" name="securityQuestion" value={formData.securityQuestion} />
             <input type="hidden" name="securityAnswer" value={formData.securityAnswer} />
             
            <div className="space-y-4">
              {currentStep === 1 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[currentStep - 1].title}</h3>
                    <Label htmlFor="confirmationText">Type <strong className="text-destructive">CONFIRM-EMERGENCY</strong> to proceed</Label>
                    <Input id="confirmationText" name="confirmationText" onChange={handleInputChange} value={formData.confirmationText} required autoFocus />
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[currentStep - 1].title}</h3>
                    <Label htmlFor="pin">Enter a 6-digit security PIN</Label>
                    <Input id="pin" name="pin" onChange={handleInputChange} value={formData.pin} type="password" maxLength={6} placeholder="******" required />
                </div>
              )}
              
              {currentStep === 3 && (
                <div className="space-y-2 animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold text-center">{STEPS[currentStep - 1].title}</h3>
                    <Label htmlFor="securityQuestion">Security Question</Label>
                    <Input id="securityQuestion" name="securityQuestion" onChange={handleInputChange} value={formData.securityQuestion} placeholder="e.g., What was your first pet's name?" required />
                    <Label htmlFor="securityAnswer">Security Answer</Label>
                    <Input id="securityAnswer" name="securityAnswer" onChange={handleInputChange} value={formData.securityAnswer} required />
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4 text-center animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold">{STEPS[currentStep - 1].title}</h3>
                    <p className="text-sm text-muted-foreground">Your contact info for verification purposes.</p>
                     <div className="text-left space-y-4">
                        <div className='flex items-center gap-2 border p-2 rounded-md'>
                            <Mail className="h-5 w-5 text-muted-foreground"/>
                            <span>{formData.email}</span>
                        </div>
                        <div className='flex items-center gap-2 border p-2 rounded-md'>
                            <Phone className="h-5 w-5 text-muted-foreground"/>
                             <span>{formData.phone}</span>
                        </div>
                     </div>
                </div>
              )}
              
               {currentStep === 5 && (
                 <div className="space-y-4 text-center animate-in fade-in-0 duration-500">
                    <h3 className="font-semibold">{STEPS[currentStep - 1].title}</h3>
                     <Alert className="bg-green-500/10 border-green-500/50 text-white">
                        <CheckCircle className="h-4 w-4" />
                        <AlertTitle>Setup Complete</AlertTitle>
                        <AlertDescription>
                            You have completed all security steps. Click below to finalize and access the admin panel.
                        </AlertDescription>
                    </Alert>
                 </div>
              )}

              {error && (
                <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex justify-between items-center pt-4">
                <Button type="button" variant="ghost" onClick={handlePrevStep} disabled={currentStep === 1}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                {currentStep < STEPS.length ? (
                     <Button type="button" variant="destructive" onClick={handleNextStep}>
                        Next Step
                     </Button>
                ) : (
                    <Button type="submit" variant="destructive">
                        Finalize & Enter
                    </Button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
