'use client';

import { useRef } from 'react';
import type { AppEvent, User } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import QRCode from 'qrcode.react';
import { Download, Instagram } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

export function QrPassView({ user, event }: { user: User; event: AppEvent }) {
  const passRef = useRef<HTMLDivElement>(null);

  // The QR code contains a relative URL path to the user's pass page.
  // This is more robust for scanning as it doesn't depend on the domain.
  const qrData = `/admin/users/${user.id}/pass`;

  const handleDownload = () => {
    if (passRef.current) {
      htmlToImage.toPng(passRef.current)
        .then(function (dataUrl) {
          const link = document.createElement('a');
          link.download = `EventPass-${user.rollNo}.png`;
          link.href = dataUrl;
          link.click();
        });
    }
  };


  return (
    <div className="space-y-4">
        <Card ref={passRef} className="w-full max-w-sm overflow-hidden p-0 bg-card">
        <div className="bg-primary text-primary-foreground p-6 text-center">
            <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
            <p className="text-sm opacity-90">{event.venue} | {new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <CardContent className="p-8 flex flex-col items-center justify-center space-y-6">
            <div className="bg-white p-4 inline-block rounded-lg shadow-md border">
            <QRCode value={qrData} size={200} level="H" />
            </div>
            <div className="text-center">
                <p className="text-lg font-semibold">{event.name}</p>
                <p className="text-muted-foreground">Unique ID: {user.rollNo}</p>
                <p className="text-muted-foreground">Contact: {user.phoneNumber || 'N/A'}</p>
            </div>
             <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
                <span>Created by Jay Kamble</span>
                <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
                  <Instagram className="h-3 w-3 hover:text-primary transition-colors" />
                </a>
              </div>
        </CardContent>
        </Card>
      <Button onClick={handleDownload} className="w-full">
        <Download className="mr-2 h-4 w-4" /> Download as PNG
      </Button>
    </div>
  );
}
