
'use client';

import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InstagramLogo } from '../icons/instagram-logo';
import { Paintbrush } from 'lucide-react';

export function CreatorCreditDialog({ open, onOpenChange, onDialogClose }: { open: boolean; onOpenChange: (open: boolean) => void; onDialogClose: () => void; }) {

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onOpenChange(false);
        onDialogClose();
      }, 2500); // Auto-close after 2.5 seconds
      return () => clearTimeout(timer);
    }
  }, [open, onOpenChange, onDialogClose]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass-card text-white border-fuchsia-500/50 shadow-fuchsia-500/20 p-8">
         <DialogHeader>
            <DialogTitle className="sr-only">Creator Credit</DialogTitle>
         </DialogHeader>
        <div className="flex flex-col items-center justify-center text-center space-y-4">
           <div className="footer-pill">
            <div className="!px-6 !py-2">
                 <Paintbrush className="h-6 w-6 text-fuchsia-400" />
            </div>
           </div>
          <p className="text-lg font-semibold text-shadow-md">
            This project is proudly created by Jay Kamble.
          </p>
          <a
            href="https://instagram.com/jay_kamble"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-white/20 hover:scale-105"
          >
            Follow on Instagram <InstagramLogo className="h-5 w-5" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
