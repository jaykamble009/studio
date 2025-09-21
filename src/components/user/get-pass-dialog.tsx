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
import { GetPassForm } from './get-pass-form';
import { Ticket } from 'lucide-react';
import { CreatorCreditDialog } from './creator-credit-dialog';

export function GetPassDialog({ children }: { children: React.ReactNode }) {
  const [showCredit, setShowCredit] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleTriggerClick = () => {
    setShowCredit(true);
  };

  const handleCreditFinished = () => {
    setShowCredit(false);
    setShowForm(true);
  };

  return (
    <>
      <div onClick={handleTriggerClick}>{children}</div>

      {showCredit && <CreatorCreditDialog onFinished={handleCreditFinished} />}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md glass-card text-white border-white/20">
          <DialogHeader className="text-center items-center">
            <Ticket className="w-10 h-10 text-blue-400 mb-2" />
            <DialogTitle className="text-2xl font-headline">Get Your Pass</DialogTitle>
            <DialogDescription className="text-gray-300">
              Enter your Unique ID to download your event pass.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6">
            <GetPassForm />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
