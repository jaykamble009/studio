

'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Phone, Mail } from 'lucide-react';
import { Admin } from '@/lib/definitions';
import { getAdmins } from '@/lib/data';

export function EmergencyContactBanner() {
  const [isLockdown, setIsLockdown] = useState(false);
  const [mainAdmin, setMainAdmin] = useState<Admin | null>(null);

  useEffect(() => {
    const checkLockdown = () => {
        const storedTimestamp = localStorage.getItem('lockdownExpiresAt');
        const active = storedTimestamp && new Date().getTime() < parseInt(storedTimestamp, 10);
        setIsLockdown(active || false);
    };

    const fetchAdmin = async () => {
        const admins = await getAdmins();
        const admin = admins.find(a => a.role === 'Admin');
        if (admin) {
            setMainAdmin(admin);
        }
    };
    
    fetchAdmin();
    checkLockdown();
    const interval = setInterval(checkLockdown, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (!isLockdown || !mainAdmin) {
    return null;
  }

  return (
    <Alert variant="destructive" className="mb-4 bg-orange-500/10 border-orange-500/50 text-white">
      <AlertTitle className="flex items-center gap-2 font-bold text-orange-400">
        <Phone className="h-5 w-5" /> Emergency Contact
      </AlertTitle>
      <AlertDescription>
        <p>For urgent issues during lockdown, please contact the main administrator:</p>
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
