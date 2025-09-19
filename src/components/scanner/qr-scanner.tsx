'use client';

import { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { validateQrAction } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { CheckCircle, XCircle, Loader2, User as UserIcon, Calendar, MapPin } from 'lucide-react';
import type { User, AppEvent } from '@/lib/definitions';
import { Button } from '../ui/button';

type ScanResult = {
  status: 'success' | 'invalid' | 'idle' | 'scanning';
  message: string;
  user?: User;
  event?: AppEvent;
};

export function QrScanner() {
  const [result, setResult] = useState<ScanResult>({ status: 'idle', message: '' });
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !isScanning) return;

    const html5QrCode = new Html5Qrcode('qr-reader');
    let qrboxFunction = function(viewfinderWidth: number, viewfinderHeight: number) {
        let minEdgePercentage = 0.7; // 70%
        let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
        let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
        return {
            width: qrboxSize,
            height: qrboxSize
        };
    }

    const startScanner = () => {
      setResult({ status: 'scanning', message: 'Initializing scanner...' });
      
      Html5Qrcode.getCameras().then(cameras => {
        if (cameras && cameras.length) {
            html5QrCode.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: qrboxFunction,
                    aspectRatio: 1.0,
                },
                async (decodedText) => {
                   if (html5QrCode.isScanning) {
                        setIsScanning(false);
                        try {
                           await html5QrCode.stop();
                        } catch(e) {
                          console.error("Error stopping scanner", e);
                        }
                        const validationResult = await validateQrAction(decodedText);
                        setResult(validationResult);
                    }
                },
                (errorMessage) => {
                    // handle errors
                })
                .then(() => setResult({ status: 'scanning', message: 'Point camera at a QR code' }))
                .catch(err => setResult({ status: 'invalid', message: 'Failed to start scanner. Check permissions.' }));
        }
      }).catch(err => {
        setResult({ status: 'invalid', message: 'Cannot access camera. Please grant permission.' })
      });
    };

    startScanner();

    return () => {
       if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().catch(err => console.error("Failed to stop scanner cleanly", err));
      }
    };
  }, [isScanning]);

  const handleCloseDialog = () => {
    setResult({ status: 'idle', message: '' });
    setIsScanning(true);
  };
  
  const ResultIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'invalid':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Loader2 className="w-16 h-16 animate-spin text-primary" />;
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>QR Code Scanner</CardTitle>
        <CardDescription>
            {result.status === 'scanning' ? result.message : 'Scan result below.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center">
        {isScanning && <div id="qr-reader" className="w-full aspect-square max-w-[400px] border rounded-lg overflow-hidden" />}
        
        <AlertDialog open={!isScanning && (result.status === 'success' || result.status === 'invalid')} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader className="flex flex-col items-center text-center">
              <ResultIcon />
              <AlertDialogTitle className="text-2xl mt-4">
                 {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
              </AlertDialogTitle>
              <AlertDialogDescription>{result.message}</AlertDialogDescription>
            </AlertDialogHeader>
            {result.status === 'success' && result.user && result.event && (
              <Card className="w-full">
                <CardHeader>
                    <CardTitle>{result.user.name}</CardTitle>
                    <CardDescription>Unique ID: {result.user.rollNo}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <p><strong>Event:</strong> {result.event.name}</p>
                    <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                        <span><strong>Location:</strong> {result.event.venue}, {result.event.address}</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span><strong>Date & Time:</strong> {new Date(result.event.date).toLocaleDateString()} at {result.event.time}</span>
                    </div>
                    <p><strong>Contact:</strong> {result.user.phoneNumber || 'N/A'}</p>
                    <p><strong>Location:</strong> {result.user.location || 'N/A'}</p>
                    <p><strong>Email:</strong> {result.user.email || 'N/A'}</p>
                </CardContent>
              </Card>
            )}
            <AlertDialogFooter>
              <Button onClick={handleCloseDialog} className="w-full">Scan Again</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </CardContent>
    </Card>
  );
}
