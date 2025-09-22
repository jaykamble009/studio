'use client';

import { useRef } from 'react';
import type { AppEvent, User, Admin } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import QRCode from 'qrcode.react';
import { Download, MapPin, User as UserIcon, Calendar, Clock } from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { InstagramLogo } from '../icons/instagram-logo';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

// Helper to format time in HH:MM AM/PM
const formatTime = (timeString?: string) => {
    if (!timeString) return '';
    return timeString;
}

export function QrPassView({ user, event, eventAdmin }: { user: User; event: AppEvent, eventAdmin: Admin | null }) {
  const passRef = useRef<HTMLDivElement>(null);

  const qrData = `/pass/${user.id}`;
  
  const googleMapsUrl = event.venue && event.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}`)}` : '#';

  const handleDownload = () => {
    if (passRef.current) {
      htmlToImage.toPng(passRef.current, { cacheBust: true })
        .then(function (dataUrl) {
          const link = document.createElement('a');
          link.download = `EventPass-${user.uniqueId}.png`;
          link.href = dataUrl;
          link.click();
        });
    }
  };


  return (
    <div className="space-y-4 w-full max-w-sm mx-auto">
        <Card ref={passRef} className="w-full overflow-hidden p-0 bg-card">
        <div className="bg-primary text-primary-foreground p-6 text-center">
            <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
            <p className="font-semibold text-lg">{event.name}</p>
             <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm opacity-90 hover:underline inline-flex items-center gap-1 mt-1">
                <MapPin className='h-4 w-4' /> {event.venue}
             </a>
        </div>
        <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center space-y-4">
            <div className="bg-white p-2 sm:p-3 inline-block rounded-lg shadow-md border w-full max-w-[280px] aspect-square">
                <QRCode value={qrData} size={1024} style={{ height: "auto", maxWidth: "100%", width: "100%" }} level="H" />
            </div>
            <div className="text-center w-full">
                <div className="flex justify-around text-sm mb-4">
                    {event.startDate && (
                        <div className='flex items-center gap-1.5'>
                            <Calendar className='h-4 w-4 text-muted-foreground' />
                             <span>{format(parseISO(event.startDate), 'dd/MM/yy')}</span>
                        </div>
                    )}
                    {event.startTime && (
                         <div className='flex items-center gap-1.5'>
                            <Clock className='h-4 w-4 text-muted-foreground' />
                            <span>{formatTime(event.startTime)}</span>
                        </div>
                    )}
                </div>

                <p className="text-muted-foreground font-mono tracking-widest text-lg">
                    ID: {user.uniqueId}
                </p>
                 {eventAdmin ? (
                    <div className="text-sm text-primary flex items-center justify-center gap-1 mt-1">
                      <UserIcon className="h-4 w-4" />
                      <span>{eventAdmin.name}</span>
                    </div>
                 ) : (
                    event.contactInfo && <a href={`tel:${event.contactInfo}`} className="text-sm text-primary hover:underline mt-1">Contact: {event.contactInfo}</a>
                 )}
            </div>
              <div
                className={cn(
                  "relative inline-flex items-center justify-center rounded-lg from-pink-500 to-yellow-500 p-0.5 text-xs font-semibold text-muted-foreground",
                  "bg-[length:400%_400%] bg-gradient-to-r animate-[background-shine_3s_linear_infinite]"
                )}
              >
                <div className="flex items-center gap-2 rounded-md bg-card px-2 py-1">
                    <span>Created by Jay Kamble</span>
                    <a href="https://www.instagram.com/jay_kamble_009" target="_blank" rel="noopener noreferrer">
                    <InstagramLogo className="h-4 w-4" />
                    </a>
                </div>
             </div>
        </CardContent>
        </Card>
      <Button onClick={handleDownload} className="w-full">
        <Download className="mr-2 h-4 w-4" /> Download as PNG
      </Button>
    </div>
  );
}
