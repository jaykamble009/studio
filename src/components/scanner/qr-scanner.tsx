'use client';

import { useEffect, useState, useRef } from 'react';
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
import { CheckCircle, XCircle, Loader2, AlertTriangle, MapPin } from 'lucide-react';
import type { User, AppEvent } from '@/lib/definitions';
import { Button } from '../ui/button';
import { Alert, AlertTitle } from '../ui/alert';
import { Separator } from '../ui/separator';

type ScanResult = {
  status: 'success' | 'invalid' | 'idle' | 'scanning' | 'error';
  message: string;
  user?: User;
  event?: AppEvent;
};

export function QrScanner() {
  const [result, setResult] = useState<ScanResult>({ status: 'idle', message: '' });
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);


  useEffect(() => {
    if (typeof window !== 'undefined') {
      successAudioRef.current = new Audio('/audio/success.mp3');
      errorAudioRef.current = new Audio('/audio/error.mp3');
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const startScanner = async () => {
       if (!readerRef.current) {
        return;
      }

      try {
        await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Camera permission denied:', error);
        setHasCameraPermission(false);
        setResult({ status: 'error', message: 'Camera access denied. Please enable camera permissions in your browser settings.' });
        return;
      }
      
      const html5QrCode = new Html5Qrcode(readerRef.current.id);
      scannerRef.current = html5QrCode;
      setIsScanning(true);
      setResult({ status: 'scanning', message: 'Point camera at a QR code' });

      let qrboxFunction = function(viewfinderWidth: number, viewfinderHeight: number) {
        let minEdgePercentage = 0.7; // 70%
        let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
        let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
        return {
            width: qrboxSize,
            height: qrboxSize
        };
      }

      html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: qrboxFunction,
          aspectRatio: 1.0,
        },
        async (decodedText) => {
          if (scannerRef.current?.isScanning) {
            setIsScanning(false);
            try {
              await scannerRef.current.stop();
            } catch(e) {
              console.error("Error stopping scanner", e);
            }
            const validationResult = await validateQrAction(decodedText);
            setResult(validationResult);
            if (validationResult.status === 'success') {
                successAudioRef.current?.play();
            } else {
                errorAudioRef.current?.play();
            }
          }
        },
        (errorMessage) => {
          // ignore errors
        }
      ).catch(err => {
         setResult({ status: 'error', message: 'Failed to start scanner. Check camera permissions.' });
         console.error(err);
      });
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Failed to stop scanner cleanly", err));
      }
    };
  }, []);

  const handleCloseDialog = () => {
    // Reload the page to ensure a clean state for the scanner
    window.location.reload();
  };
  
  const ResultIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'invalid':
         // Specific check for already checked-in users to provide a different icon/feel if desired
        if (result.message.includes("already checked in")) {
            return <AlertTriangle className="w-16 h-16 text-yellow-500" />;
        }
        return <XCircle className="w-16 h-16 text-red-500" />;
      case 'error':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Loader2 className="w-16 h-16 animate-spin text-primary" />;
    }
  };

  const googleMapsUrl = result?.event ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${result.event.venue}, ${result.event.address}`)}` : '';

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>QR Code Scanner</CardTitle>
        <CardDescription>
            {isScanning ? 'Point camera at a QR code' : 'Scan result below.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center">
        <div id="qr-reader" ref={readerRef} className="w-full aspect-square max-w-[400px] border rounded-lg overflow-hidden" />
        
        {hasCameraPermission === false && (
           <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Camera Access Denied</AlertTitle>
              <AlertDialogDescription>
                Please enable camera permissions in your browser settings to use the scanner.
              </AlertDialogDescription>
            </Alert>
        )}

        <AlertDialog open={result.status === 'success' || result.status === 'invalid'} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader className="flex flex-col items-center text-center">
              <ResultIcon />
              <AlertDialogTitle className="text-2xl mt-4">
                 {result.message.includes("already checked in") ? "Already Checked In" : result.status.charAt(0).toUpperCase() + result.status.slice(1)}
              </AlertDialogTitle>
              <AlertDialogDescription>{result.message}</AlertDialogDescription>
            </AlertDialogHeader>
            {result.user && result.event && (
              <Card className="w-full text-left">
                <CardHeader>
                    <CardTitle>{result.user.name}</CardTitle>
                    <CardDescription>Unique ID: {result.user.uniqueId}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div>
                        <p><strong>Phone:</strong> {result.user.phoneNumber || 'N/A'}</p>
                        <p><strong>Email:</strong> {result.user.email || 'N/A'}</p>
                        <p><strong>Standard:</strong> {result.user.standard || 'N/A'}</p>
                    </div>
                    <Separator />
                     <div>
                        <h4 className="font-semibold mb-1">Event Details</h4>
                        <p><strong>Event:</strong> {result.event.name}</p>
                        {result.user.entryTime && <p><strong>Check-in Time:</strong> {new Date(result.user.entryTime).toLocaleTimeString()}</p>}
                         <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                            <MapPin className='h-4 w-4' /> {result.event.venue}
                        </a>
                     </div>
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
