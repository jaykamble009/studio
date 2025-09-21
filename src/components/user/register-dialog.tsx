'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RegistrationForm } from './registration-form';
import { QrCode } from 'lucide-react';
import { CreatorCreditDialog } from './creator-credit-dialog';

export function RegisterDialog({ children }: { children: React.ReactNode }) {
  const [showCredit, setShowCredit] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleTriggerClick = () => {
    setShowCredit(true);
  };

  const handleCreditFinished = () => {
    setShowCredit(false);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  }

  return (
    <>
      <div onClick={handleTriggerClick}>{children}</div>

      {showCredit && <CreatorCreditDialog onFinished={handleCreditFinished} />}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md glass-card text-white border-white/20">
          <DialogHeader className="text-center items-center">
            <QrCode className="w-10 h-10 text-blue-400 mb-2" />
            <DialogTitle className="text-2xl font-headline">Event Registration</DialogTitle>
            <DialogDescription className="text-gray-300">
              Register here to get your unique ID for the event.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6">
            <RegistrationForm onBack={handleCloseForm} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
