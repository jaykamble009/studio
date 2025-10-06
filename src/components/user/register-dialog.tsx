
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { RegistrationForm } from './registration-form';
import { QrCode } from 'lucide-react';

export function RegisterDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-md glass-card text-white border-white/20">
          <DialogHeader className="text-center items-center">
            <QrCode className="w-10 h-10 text-blue-400 mb-2" />
            <DialogTitle className="text-2xl font-headline">Event Registration</DialogTitle>
            <DialogDescription className="text-gray-300">
              Register here to get your unique ID for the event.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6">
            <RegistrationForm />
          </div>
        </DialogContent>
    </Dialog>
  );
}
