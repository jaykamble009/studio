
'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Phone, Mail } from 'lucide-react';

export function EmergencyContactBanner() {
  const [isEmergency, setIsEmergency] = useState(false);

  useEffect(() => {
    const checkEmergencyStatus = () => {
      const isEmergencySession = sessionStorage.getItem('emergencyLockdownActive') === 'true';
      setIsEmergency(isEmergencySession);
    };

    checkEmergencyStatus();
    const interval = setInterval(checkEmergencyStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!isEmergency) {
    return null;
  }

  return (
    <Alert variant="destructive" className="mb-4 bg-orange-500/10 border-orange-500/50 text-white animate-pulse">
      <AlertTitle className="flex items-center gap-2 font-bold text-orange-400">
        <Phone className="h-5 w-5" /> Emergency Contact
      </AlertTitle>
      <AlertDescription>
        <p>For urgent issues, please contact the emergency administrator:</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
            <a href="mailto:jk365242@gmail.com" className="flex items-center gap-2 text-sm hover:underline">
                <Mail className="h-4 w-4" /> jk365242@gmail.com
            </a>
            <a href="tel:9561274934" className="flex items-center gap-2 text-sm hover:underline">
                <Phone className="h-4 w-4" /> 9561274934
            </a>
        </div>
      </AlertDescription>
    </Alert>
  );
}
