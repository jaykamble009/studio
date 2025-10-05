
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { InstagramLogo } from '../icons/instagram-logo';
import { X } from 'lucide-react';
import { Progress } from '../ui/progress';

export function CreatorCreditDialog({ onFinished }: { onFinished: () => void }) {
  const [open, setOpen] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        setOpen(false);
        onFinished();
      }, 3000); // Auto-close after 3 seconds

       const progressTimer = setInterval(() => {
        setProgress(prev => (prev >= 100 ? 100 : prev + 100 / 30));
      }, 100);

      return () => {
        clearTimeout(timer);
        clearInterval(progressTimer);
      };
    }
  }, [open, onFinished]);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setOpen(false);
      onFinished();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xs glass-card text-white border-white/20 p-0">
        <DialogHeader className="text-center items-center p-6 pb-2">
           <DialogTitle className="text-lg font-normal">Created by</DialogTitle>
          <p className="text-2xl font-bold font-headline">Jay Kamble</p>
        </DialogHeader>
        <div className="flex justify-center pb-6">
            <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-110">
                <InstagramLogo className="h-12 w-12" />
            </a>
        </div>
         <Progress value={progress} className="h-1 bg-white/20 [&>div]:bg-gradient-to-r from-blue-500 to-purple-600"/>
        <DialogClose asChild>
            <button className="absolute right-2 top-2 rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100">
                 <X className="h-4 w-4" />
            </button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
